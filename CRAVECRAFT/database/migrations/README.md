# CraveCraft Database Migrations

This directory contains database migration documentation and, when required,
migration scripts for the CraveCraft platform.

CraveCraft uses MongoDB with Mongoose. Database changes must be planned,
reviewed, tested, and applied in a controlled order so that customer orders,
payments, restaurants, food data, delivery information, and administrative
data remain safe.

---

## 1. Migration Principles

Every database change should follow these principles:

1. Never make destructive changes directly in production.
2. Back up important production data before structural changes.
3. Test migrations against a database containing realistic data.
4. Make migrations as small and focused as possible.
5. Prefer backward-compatible changes.
6. Keep migrations deterministic and repeatable where practical.
7. Never depend on undocumented manual database changes.
8. Record the purpose and expected effect of every migration.
9. Verify the database after every migration.
10. Never modify historical migrations that have already been executed.

---

# 2. Migration Naming Convention

Migration files should use an increasing numeric prefix followed by a
short descriptive name.

Recommended format:

```text
NNNN_description.js