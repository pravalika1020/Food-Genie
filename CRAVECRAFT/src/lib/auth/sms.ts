export type SmsProvider =
  | "twilio_verify"
  | "twilio"
  | "fast2sms"
  | "msg91";

export function isTwilioVerifyConfigured(): boolean {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_VERIFY_SERVICE_SID
  );
}

export function isTwilioSmsConfigured(): boolean {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      (process.env.TWILIO_PHONE_NUMBER ||
        process.env.TWILIO_MESSAGING_SERVICE_SID)
  );
}

export function isFast2SmsConfigured(): boolean {
  return Boolean(process.env.FAST2SMS_API_KEY);
}

export function isMsg91Configured(): boolean {
  return Boolean(process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID);
}

export function getActiveSmsProvider(): SmsProvider | null {
  if (isTwilioVerifyConfigured()) return "twilio_verify";
  if (isTwilioSmsConfigured()) return "twilio";
  if (isFast2SmsConfigured()) return "fast2sms";
  if (isMsg91Configured()) return "msg91";
  return null;
}

export function isSmsGatewayConfigured(): boolean {
  return getActiveSmsProvider() !== null;
}

function getTwilioBasicAuth(): string {
  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const token = process.env.TWILIO_AUTH_TOKEN!;
  return `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`;
}

/**
 * Starts a Twilio Verify SMS challenge (no dedicated sender number required).
 */
export async function startTwilioVerifyOtp(
  normalizedPhone: string
): Promise<{ delivered: true; provider: "twilio_verify" } | { delivered: false; error: string }> {
  const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID!;
  const body = new URLSearchParams();
  body.set("To", normalizedPhone);
  body.set("Channel", "sms");

  try {
    const res = await fetch(
      `https://verify.twilio.com/v2/Services/${serviceSid}/Verifications`,
      {
        method: "POST",
        headers: {
          Authorization: getTwilioBasicAuth(),
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) {
      const errJson = (await res.json().catch(() => ({}))) as {
        message?: string;
      };
      return {
        delivered: false,
        error: errJson.message || "Twilio Verify SMS request failed.",
      };
    }
    return { delivered: true, provider: "twilio_verify" };
  } catch {
    return { delivered: false, error: "Unable to reach Twilio Verify API." };
  }
}

export async function checkTwilioVerifyOtp(
  normalizedPhone: string,
  code: string
): Promise<{ valid: boolean; reason?: string }> {
  const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID!;
  const body = new URLSearchParams();
  body.set("To", normalizedPhone);
  body.set("Code", code.trim());

  try {
    const res = await fetch(
      `https://verify.twilio.com/v2/Services/${serviceSid}/VerificationCheck`,
      {
        method: "POST",
        headers: {
          Authorization: getTwilioBasicAuth(),
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
        signal: AbortSignal.timeout(8000),
      }
    );
    const json = (await res.json().catch(() => ({}))) as {
      status?: string;
      valid?: boolean;
      message?: string;
    };
    if (!res.ok) {
      return { valid: false, reason: json.message || "Invalid or expired OTP." };
    }
    if (json.status === "approved" || json.valid === true) {
      return { valid: true };
    }
    return { valid: false, reason: "Incorrect OTP code. Please try again." };
  } catch {
    return { valid: false, reason: "Unable to verify OTP with SMS service." };
  }
}

export async function sendRealTimeSmsOtp(
  normalizedPhone: string,
  otpCode: string
): Promise<
  | { delivered: true; provider: Exclude<SmsProvider, "twilio_verify"> }
  | { delivered: false; error: string }
> {
  if (isTwilioSmsConfigured()) {
    const sid = process.env.TWILIO_ACCOUNT_SID!;
    const body = new URLSearchParams();
    body.set("To", normalizedPhone);
    if (process.env.TWILIO_MESSAGING_SERVICE_SID) {
      body.set(
        "MessagingServiceSid",
        process.env.TWILIO_MESSAGING_SERVICE_SID
      );
    } else {
      body.set("From", process.env.TWILIO_PHONE_NUMBER!);
    }
    body.set(
      "Body",
      `Your CraveCraft verification OTP is ${otpCode}. Valid for 5 minutes. Do not share this code.`
    );

    try {
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
        {
          method: "POST",
          headers: {
            Authorization: getTwilioBasicAuth(),
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: body.toString(),
          signal: AbortSignal.timeout(8000),
        }
      );
      if (!res.ok) {
        const errJson = (await res.json().catch(() => ({}))) as {
          message?: string;
        };
        return {
          delivered: false,
          error: errJson.message || "Twilio SMS dispatch failed.",
        };
      }
      return { delivered: true, provider: "twilio" };
    } catch {
      return {
        delivered: false,
        error: "Unable to reach Twilio SMS gateway.",
      };
    }
  }

  if (isFast2SmsConfigured()) {
    const tenDigit = normalizedPhone.startsWith("+91")
      ? normalizedPhone.slice(3)
      : normalizedPhone.replace(/\D/g, "");
    const route = process.env.FAST2SMS_ROUTE === "q" ? "q" : "otp";
    try {
      const payload =
        route === "q"
          ? {
              route: "q",
              message: `Your CraveCraft login OTP is ${otpCode}. Valid for 5 minutes.`,
              numbers: tenDigit,
            }
          : {
              route: "otp",
              variables_values: otpCode,
              numbers: tenDigit,
            };

      const res = await fetch("https://www.fast2sms.com/dev/bulkV2", {
        method: "POST",
        headers: {
          authorization: process.env.FAST2SMS_API_KEY!,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      });
      const json = (await res.json().catch(() => ({}))) as {
        return?: boolean;
        message?: string | string[];
      };
      if (!res.ok || json.return === false) {
        const msg = Array.isArray(json.message)
          ? json.message.join(", ")
          : json.message;
        return {
          delivered: false,
          error: msg || "Fast2SMS OTP delivery failed.",
        };
      }
      return { delivered: true, provider: "fast2sms" };
    } catch {
      return {
        delivered: false,
        error: "Unable to reach Fast2SMS gateway.",
      };
    }
  }

  if (isMsg91Configured()) {
    const mobile = normalizedPhone.replace(/^\+/, "");
    try {
      const res = await fetch("https://control.msg91.com/api/v5/otp", {
        method: "POST",
        headers: {
          authkey: process.env.MSG91_AUTH_KEY!,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          template_id: process.env.MSG91_TEMPLATE_ID!,
          mobile,
          otp: otpCode,
        }),
        signal: AbortSignal.timeout(8000),
      });
      const json = (await res.json().catch(() => ({}))) as {
        type?: string;
        message?: string;
      };
      if (!res.ok || json.type === "error") {
        return {
          delivered: false,
          error: json.message || "MSG91 OTP delivery failed.",
        };
      }
      return { delivered: true, provider: "msg91" };
    } catch {
      return {
        delivered: false,
        error: "Unable to reach MSG91 gateway.",
      };
    }
  }

  return {
    delivered: false,
    error: "No live SMS provider configured.",
  };
}
