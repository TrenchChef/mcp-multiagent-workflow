# Project Immutables

This document defines non-negotiable constraints for this project. Changes to any item below require explicit team decision and documentation update.

## 1. Critical Identifiers

- **API Version**: v1 — Do not change without migration plan
- **Database Schema Version**: Current schema is immutable; use migrations for changes
- **Service Endpoints**: Production URLs are fixed; changes require coordinated deployment

## 2. Business Logic Constraints

- **Rate Limits**: API rate limits are set in production config; do not hardcode overrides
- **Validation Rules**: Input validation rules defined in schema files are authoritative
- **Error Codes**: Published error codes must remain stable for API consumers

## 3. Security Requirements

- **Authentication**: All endpoints require authentication unless explicitly documented as public
- **Data Encryption**: PII must be encrypted at rest and in transit
- **Key Management**: Keys are managed via secrets manager; never commit to repo
- **Logging**: No PII in logs; use anonymized identifiers only

## 4. Privacy

- **Data Retention**: User data retained per privacy policy; deletion requests honored within 30 days
- **Third-party Sharing**: No user data shared without explicit consent
- **Analytics**: Only aggregated, anonymized data for analytics

## 5. Operational

- **Uptime SLA**: 99.9% target; changes require stakeholder approval
- **Backup Schedule**: Daily backups; retention per compliance requirements
- **Incident Response**: Follow documented runbook; escalation within 15 minutes
