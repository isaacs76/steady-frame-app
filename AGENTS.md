# Architecture rules
- SOS content and session tracking use dedicated public tables with RLS; entitlement writes are server-only so clients cannot grant themselves paid access.
- SOS audio uses a private bucket with reads authorized by the matching SOS item's access policy; clients cannot upload or modify catalogue audio.
- Application-owned SOS user identifiers are plain UUIDs, without foreign keys into managed auth tables, to comply with Cloud schema boundaries.
- SOS metadata is exposed through a security-invoker view backed by a narrowly scoped authenticated definer function; paid bodies remain behind base-table RLS.
- SOS outcomes seed today's diet check only when no daily answer exists; existing daily checks take precedence so SOS cannot overwrite a member's answer.
- SOS screens are protected standalone routes and billing stays behind the billing module until a real purchase provider is integrated.