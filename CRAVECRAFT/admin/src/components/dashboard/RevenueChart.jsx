import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const defaultData = [
  { name: "Mon", revenue: 0 },
  { name: "Tue", revenue: 0 },
  { name: "Wed", revenue: 0 },
  { name: "Thu", revenue: 0 },
  { name: "Fri", revenue: 0 },
  { name: "Sat", revenue: 0 },
  { name: "Sun", revenue: 0 },
];

const formatCurrency = (value) => {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
};

const RevenueChart = ({ data = defaultData }) => {
  const chartData = Array.isArray(data) ? data : defaultData;

  return (
    <div className="cc-chart-card">
      <div className="cc-chart-header">
        <div>
          <h3>Revenue</h3>
          <p>Revenue generated over time</p>
        </div>
      </div>

      <div
        className="cc-chart-container"
        style={{
          width: "100%",
          height: 300,
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{
              top: 10,
              right: 20,
              left: 10,
              bottom: 10,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              tickLine={false}
              axisLine={false}
              tickFormatter={formatCurrency}
            />

            <Tooltip
              formatter={(value) => [
                formatCurrency(value),
                "Revenue",
              ]}
            />

            <Line
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default RevenueChart;