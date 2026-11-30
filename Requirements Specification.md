# Software Requirements Specification — Safe Space

**Project Type:** Web-Based Mental Health Support System
**Document Version:** 1.0
**Document Status:** Initial Draft
**Prepared By:** Blessings Ziella
**Date:** November 2026

> **Confidentiality Note**
> This document is a project planning draft intended to guide requirements analysis, design, development and testing. Requirements should be validated with relevant stakeholders before implementation.

---

## Document Control

| Item | Description |
| --- | --- |
| Document title | Software Requirements Specification — Safe Space |
| Version | 1.0 |
| Status | Initial draft for review |
| Prepared by | Blessings Ziella |
| Date | November 2026 |
| Intended audience | Project owner, developers, designers, testers and relevant stakeholders |

---

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification (SRS) defines the proposed functional and non-functional requirements for Safe Space. It describes the system's intended purpose, scope, users, features, data needs, security expectations, interfaces and testing requirements. It is intended to guide the analysis, design, development, implementation and evaluation of the system.

### 1.2 Project Background

Mental health challenges affect people across different age groups and communities. Some individuals may find it difficult to seek support because of stigma, fear of judgement, limited awareness or difficulty identifying appropriate services. Safe Space is proposed as a web-based platform that promotes mental health awareness, encourages healthy emotional expression and helps users find reliable information and appropriate support.

### 1.3 Problem Statement

People experiencing emotional or psychological difficulties may lack an accessible, supportive digital environment in which they can learn about mental health, reflect on their well-being and identify appropriate sources of help. Stigma and limited awareness can create additional barriers to seeking assistance. Safe Space aims to address part of this gap through accessible educational resources, moderated peer interaction and clear signposting to suitable support services.

### 1.4 Project Objectives

1. Provide accessible and reliable mental health educational resources.
2. Encourage users to reflect on and express their emotional well-being.
3. Offer a carefully moderated environment for supportive discussion.
4. Provide information about suicide prevention and how to seek help.
5. Direct users to appropriate professional, community and emergency support services.
6. Promote respectful, stigma-free conversations about mental health.
7. Protect users' personal information through privacy-conscious design.

### 1.5 Definitions and Abbreviations

| Term | Meaning |
| --- | --- |
| SRS | Software Requirements Specification |
| User | A person accessing the Safe Space platform |
| Administrator | An authorised person who manages platform content and operations |
| Support personnel | An appropriately authorised person responsible for support or referral activities |
| Anonymous sharing | Public display of a post without showing the author's real identity |
| Crisis information | Information directing a user to suitable urgent or emergency assistance |

---

## 2. Project Scope

### 2.1 In-Scope Features

- User registration, login and logout.
- A user dashboard with access to platform features.
- Mental health education and awareness resources.
- Emotional well-being check-ins for personal reflection.
- Anonymous or pseudonymous sharing, subject to moderation and privacy safeguards.
- Moderated community discussions.
- Suicide-prevention awareness and crisis-support information.
- Contact and referral information for relevant support services.
- Administrative tools for managing accounts, resources and reported content.

### 2.2 Out-of-Scope Features

- Diagnosing mental health conditions.
- Replacing professional counselling, medical assessment or treatment.
- Prescribing medication or recommending changes to treatment.
- Providing emergency response or guaranteeing immediate intervention.
- Representing peer discussion as professional clinical advice.

### 2.3 Assumptions and Constraints

- Users will generally access the system through an internet-enabled device and modern web browser.
- The initial release is expected to be a responsive website.
- Support-service contact details must be verified and kept up to date before publication.
- The project owner must decide the initial target age group and geographical coverage before launch.
- Any collection or processing of sensitive personal information must be reviewed against applicable privacy and data-protection obligations.

---

## 3. User Classes and Characteristics

| User class | Main capabilities and responsibilities |
| --- | --- |
| General user | Browse public resources; register and sign in if required; complete optional check-ins; participate in permitted discussions; access support information. |
| Administrator | Manage platform content and accounts; review reports; moderate discussions; maintain support information and system settings. |
| Support personnel | Where this role is approved and staffed, access only the information necessary for their authorised support or referral duties. |

Access to personal or sensitive information must be limited according to role and legitimate operational need. The system must not imply that support personnel are available unless a real, staffed service has been established.

---

## 4. Functional Requirements

| ID | Requirement |
| --- | --- |
| **FR-01** — Account registration | The system shall allow a user to create an account by submitting the minimum required registration information. |
| **FR-02** — Authentication | The system shall allow registered users to sign in and sign out securely. The system should provide a secure password-reset process. |
| **FR-03** — User dashboard | The system shall provide an authenticated user with a dashboard linking to relevant features and resources. |
| **FR-04** — Educational resources | The system shall display organised mental health information, including stress, anxiety, depression awareness, emotional well-being, self-care, suicide prevention and seeking professional help. |
| **FR-05** — Emotional check-in | The system shall allow users to record an optional mood or emotional well-being check-in and, if they choose, add a short reflection. |
| **FR-06** — Check-in history and controls | If check-in history is stored, the system shall restrict access to the relevant user and provide clear information about retention and deletion. |
| **FR-07** — Anonymous or pseudonymous sharing | The system shall allow users to submit posts without displaying their real names publicly. The system shall explain the limits of anonymity, including any information retained for security or moderation. |
| **FR-08** — Community discussions | The system shall provide discussion functionality subject to published community rules and moderation. |
| **FR-09** — Content reporting | The system shall allow users to report content that may be harmful, abusive, unsafe or inappropriate. |
| **FR-10** — Moderation | The system shall allow authorised moderators or administrators to review reported content and take proportionate action under documented procedures. |
| **FR-11** — Crisis-support information | The system shall make crisis and emergency-support information easy to locate and shall clearly state that the platform is not an emergency-response service. |
| **FR-12** — Support directory | The system shall display verified contact and referral information for relevant organisations and services, including the date on which the information was last checked. |
| **FR-13** — Contact function | The system shall provide a method for users to contact the platform operator, with clear information about expected response times and the limits of the service. |
| **FR-14** — Content management | Authorised administrators shall be able to create, edit, publish, archive and remove educational resources. |
| **FR-15** — Account administration | Authorised administrators shall be able to manage accounts and apply access restrictions where justified and documented. |
| **FR-16** — Privacy information | The system shall make its privacy notice, community guidelines and terms of use accessible to users. |

---

## 5. Non-Functional Requirements

| ID | Category | Requirement |
| --- | --- | --- |
| NFR-01 | Security | Passwords shall be stored using a suitable modern password-hashing algorithm; plaintext passwords shall never be stored. |
| NFR-02 | Access control | The system shall enforce role-based access controls and deny unauthorised access to restricted functions and records. |
| NFR-03 | Privacy | The system shall collect only information necessary for defined purposes and explain how information is used, stored and deleted. |
| NFR-04 | Transport security | Production access shall use HTTPS to protect information in transit. |
| NFR-05 | Usability | Navigation, labels and instructions shall be clear and consistent for users with varying levels of digital experience. |
| NFR-06 | Responsive design | Pages shall adapt to common mobile, tablet and desktop screen sizes. |
| NFR-07 | Compatibility | The system shall support current versions of commonly used modern browsers. |
| NFR-08 | Performance | The system shall load key pages within a reasonable time under the expected operating conditions. |
| NFR-09 | Reliability | The system shall handle errors gracefully and avoid exposing technical or sensitive information in error messages. |
| NFR-10 | Maintainability | The application shall use a modular structure and documented configuration to support maintenance. |
| NFR-11 | Accessibility | The interface should use readable text, adequate contrast, keyboard-accessible controls and descriptive labels. |
| NFR-12 | Backup and recovery | A documented backup and recovery process shall be established for production data. |

---

## 6. System and Technology Requirements

### 6.1 Proposed Development Technologies

| Technology | Proposed purpose |
| --- | --- |
| HTML5 | Structure of web pages |
| CSS3 | Layout, styling and responsive presentation |
| JavaScript | Client-side interaction and validation |
| Node.js | Server-side JavaScript runtime |
| Express.js | Backend web application framework |
| MySQL | Relational database management |
| Visual Studio Code | Development environment |
| Git | Source-code version control (recommended) |

These technologies are proposed rather than mandatory. The final technology stack should be confirmed during system design. XAMPP may be used for local MySQL development if appropriate, but it is not required for a Node.js and MySQL application.

### 6.2 Hardware Requirements

Development requires a computer capable of running a code editor, a modern browser, Node.js and a local database. A minimum of 4 GB RAM may be workable; 8 GB or more is recommended. End users require an internet-enabled smartphone, tablet or computer with a modern browser.

---

## 7. Database Requirements

The database design shall support the approved system features while minimising the collection of sensitive information. The following entities are proposed and must be refined during database design.

| Proposed table | Purpose |
| --- | --- |
| Users | Account details and authentication-related information, limited to what is necessary. |
| Roles | User roles and permissions. |
| Resources | Educational articles and other approved materials. |
| Mood_Checkins | Optional emotional check-in records, if the feature is enabled and storage is justified. |
| Posts | Community discussion posts, including public display identity settings. |
| Comments | Responses to discussion posts. |
| Reports | User-submitted reports about potentially harmful or inappropriate content. |
| Support_Contacts | Verified support organisation details and review dates. |
| Moderation_Actions | Records of moderation decisions and authorised actions. |

Database controls shall include appropriate validation, access restrictions, secure credential handling, backup procedures and a documented retention and deletion policy. Sensitive check-in data should not be collected or retained unless there is a clear purpose and suitable safeguards.

---

## 8. External Interface Requirements

### 8.1 User Interface

The interface shall be calm, clear, accessible and consistent. The design should avoid judgemental language, alarming visual treatments and unnecessary complexity. Important support information should be reachable without requiring users to create an account.

### 8.2 Browser and Device Interface

The website shall be usable through modern web browsers on mobile phones, tablets and desktop computers.

### 8.3 External Services

If the project integrates with external support organisations, email services or other providers, each integration must be assessed for reliability, privacy, security and the provider's permission to use its service.

---

## 9. Security, Privacy and User Safety

- Publish a clear privacy notice explaining what information is collected, why it is needed, who can access it and how long it is retained.
- Use secure password hashing, input validation, secure sessions and role-based permissions.
- Protect the application against common web vulnerabilities, including injection, cross-site scripting and cross-site request forgery where applicable.
- Do not promise absolute anonymity. Explain any technical or legal limits clearly.
- Do not expose private mood records or account details through public profiles, posts or URLs.
- Provide clear community rules and a documented process for reporting and moderating harmful content.
- Display crisis-support information prominently and verify contact details before publication.
- Do not present automated check-ins as diagnosis, risk prediction or a substitute for professional assessment.
- Establish an incident-response process for suspected data breaches and serious platform-safety concerns.
- Review applicable Zambian data-protection and other relevant legal requirements before collecting or processing personal information.

> **Safety limitation:** Safe Space must not be represented as a crisis hotline or monitored emergency service unless such a service is formally established, appropriately staffed and governed by clear response procedures.

---

## 10. Use Case Summary

| Use case | Primary actor | Description |
| --- | --- | --- |
| Register account | General user | Creates an account using the required information. |
| Sign in | General user | Authenticates to access account-based features. |
| Browse resources | General user | Views mental health education and awareness materials. |
| Complete check-in | General user | Records an optional emotional well-being reflection. |
| Publish a post | General user | Shares a contribution using the platform's approved identity options. |
| Report content | General user | Flags content for moderator review. |
| Access support information | General user | Views verified support and emergency information. |
| Manage resources | Administrator | Creates, edits and publishes educational content. |
| Moderate content | Administrator | Reviews reports and applies documented moderation actions. |
| Manage accounts | Administrator | Manages account access and user-related administration. |

---

## 11. Testing and Acceptance Requirements

| Testing type | Expected verification |
| --- | --- |
| Functional testing | Each approved feature performs the actions described in its functional requirement. |
| Usability testing | Representative users can navigate key pages and understand the information presented. |
| Security testing | Authentication, permissions, input handling and data access controls resist unauthorised access. |
| Compatibility testing | The website displays and functions correctly on supported browsers and screen sizes. |
| Performance testing | Key pages and operations perform acceptably under expected usage. |
| Privacy testing | Private records are not exposed to unauthorised users and data controls behave as documented. |
| User acceptance testing | Project stakeholders confirm that the agreed requirements have been met. |

### 11.1 Initial Acceptance Criteria

1. Users can access public information without unnecessary barriers.
2. Registration, sign-in and sign-out work as specified, if accounts are enabled.
3. Educational resources display correctly and can be managed by authorised administrators.
4. Optional check-ins are stored and displayed only as permitted by the privacy design.
5. Public posts do not display users' real names when anonymous or pseudonymous sharing is selected.
6. Users can report inappropriate content and authorised personnel can review reports.
7. Crisis-support information is visible, accurate and has been verified before release.
8. Unauthorised users cannot access restricted accounts, records or administrative functions.
9. The system passes the agreed functional, security, privacy and user acceptance tests.

---

## 12. Future Enhancements

- Integration with qualified mental health professionals or established support organisations.
- A request or booking process for counselling appointments, subject to provider agreements.
- Additional local languages.
- A dedicated mobile application.
- Personalised educational content based on user-selected interests, without making clinical claims.
- Additional accessibility features.
- Expanded partnerships with verified community organisations.

---

## 13. Project Success Criteria

The project will be considered successful when the implemented system meets the approved functional and non-functional requirements, provides accessible and reliable educational information, protects user privacy, supports safe and moderated interaction, and directs users to verified sources of appropriate help.

---

## 14. Conclusion

This SRS establishes an initial requirements baseline for the proposed Safe Space web application. It defines the system's purpose, scope, users, functional capabilities, quality requirements, data needs, security expectations and testing approach. The document should be reviewed and updated as stakeholder decisions are made and the system design becomes more detailed.

---

## 15. Items Requiring Confirmation

The following decisions must be confirmed before the requirements are treated as final:

1. Target audience: young people, adults or the general population.
2. Initial geographical coverage: Zambia only or a wider audience.
3. Support model: educational resources and moderated peer support only, or a formally staffed professional-support component.
4. Whether account registration is required for all features or only selected features.
5. Whether mood check-in records will be stored, and for how long.
6. Who will moderate community content, during what hours and under what escalation procedure.
7. Which verified local support and emergency contacts will be published.
8. Applicable privacy, safeguarding and data-protection obligations.

---

*Safe Space SRS — Version 1.0 | Initial Draft*
