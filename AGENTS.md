# Architecture rules
- SOS content and session tracking use dedicated public tables with RLS; entitlement writes are server-only so clients cannot grant themselves paid access.
- SOS audio uses a private bucket with reads authorized by the matching SOS item's access policy; clients cannot upload or modify catalogue audio.
- Application-owned SOS user identifiers are plain UUIDs, without foreign keys into managed auth tables, to comply with Cloud schema boundaries.