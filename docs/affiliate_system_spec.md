
# Affiliate Referral System: Product &amp; Architecture Specification

**Version:** 1.0
**Date:** 2024-10-27
**Author:** Senior Product Manager / Solutions Architect

## Overview

This document specifies the design and architecture for a secure, auditable, and scalable affiliate referral system for VisaStrike and associated sub-brands. The system is designed for the unique operational needs of the Kenyan market, emphasizing mobile-first interactions (especially WhatsApp) and robust tracking for a split-payment (deposit/balance) business model.

---

### 1. Scope & Use Cases

#### In-Scope Use Cases

*   **UC-1: Agent Onboarding & Approval**
    *   A potential Referral Agent registers through a public-facing form.
    *   Agent provides basic profile info (name, phone/WhatsApp, email).
    *   Admin reviews the application, performs KYC-lite checks, and either approves or rejects the agent.
    *   Upon approval, the agent gains access to their portal.

*   **UC-2: Referral Link Generation & Sharing**
    *   An approved agent logs into their portal.
    *   The portal displays a unique, permanent referral link (`?ref={agent_id}`).
    *   The agent can select a specific brand campaign to generate a campaign-specific link.
    *   A "Share on WhatsApp" button pre-populates a message with the referral link and campaign context.
    *   A QR code containing the referral link is available for download.

*   **UC-3: Coupon Code Referral**
    *   Each agent is assigned a unique, memorable coupon code (e.g., `AGENTNAME10`).
    *   This code can be shared offline.
    *   When a customer applies the coupon at checkout, the referring agent is credited with the sale, even if no referral link was clicked.

*   **UC-4: Lead & Conversion Attribution**
    *   A customer clicks an agent's referral link. A tracking cookie is set.
    *   The customer browses the site and makes a purchase, paying the 50% deposit.
    *   The system attributes the order to the referring agent based on attribution rules.
    *   A commission is created with "Pending" status.

*   **UC-5: Balance Payment & Commission Approval**
    *   The customer pays the remaining balance on their order.
    *   The system detects the balance payment and links it to the initial deposit order.
    *   The corresponding "Pending" commission is updated to "Approved" status, making it eligible for payout.

*   **UC-6: Payout Processing**
    *   The Finance role generates a payout batch for all "Approved" commissions.
    *   The system calculates the total amount owed to each agent.
    *   A CSV export is generated for processing via bank transfer or M-PESA (manual bulk payment).
    *   After payment, the Finance role marks the payout batch as "Paid," updating the status of all included commissions.

#### Lead Attribution Rules
*   **Model:** **Last Click, 30-Day Cookie**. The last referral link a customer clicks before the purchase gets credit for the sale. The cookie is valid for 30 days.
*   **Coupon Priority:** If a coupon code is used at checkout, the agent associated with that coupon **always** gets the commission, overriding any cookie-based attribution. This is critical for WhatsApp/offline referrals.
*   **Self-Referrals:** **Not allowed.** The system will block commissions if the agent's details (e.g., email, IP address at time of purchase) match the customer's details.

---

### 2. Data Model

The data model will consist of the following tables. Primary Keys are `id`.

| Table Name | Description |
| :--- | :--- |
| `vs_agents` | Stores Referral Agent profiles and status. |
| `vs_campaigns` | Defines affiliate campaigns for different brands and commission structures. |
| `vs_referral_events`| Logs every click on a referral link for tracking and analytics. |
| `vs_orders` | Tracks customer orders, linking deposits to balance payments. |
| `vs_commission_ledger` | The core ledger for all commissions, tracking their lifecycle. |
| `vs_payouts` | Records batch payouts made to agents. |
| `vs_audit_log` | Logs critical changes to the system for audibility. |

#### Table Schemas

**`vs_agents`**
| Column | Type | Description | Index |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | Primary Key | PK |
| `user_id` | `BIGINT` | FK to `wp_users.id` | Yes |
| `full_name` | `VARCHAR(255)`| | |
| `whatsapp_phone`| `VARCHAR(20)` | Unique, used for login/comms | Yes |
| `referral_code` | `VARCHAR(50)` | Unique, auto-generated short code | Yes (Unique) |
| `coupon_code` | `VARCHAR(50)` | Unique, memorable coupon code | Yes (Unique) |
| `status` | `ENUM('pending_approval', 'active', 'disabled', 'banned')` | Default: `pending_approval` | Yes |
| `payout_method` | `ENUM('bank_transfer', 'mpesa')` | | |
| `payout_details`| `JSON` | Stores bank account or M-PESA details | |
| `tax_id` | `VARCHAR(100)` | Optional (e.g., KRA PIN) | |
| `created_at` | `TIMESTAMP` | | |
| `updated_at` | `TIMESTAMP` | | |

**`vs_campaigns`**
| Column | Type | Description | Index |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | Primary Key | PK |
| `name` | `VARCHAR(255)` | e.g., "StrikeStart Q4 Promo" | |
| `sub_brand_id`| `VARCHAR(50)` | e.g., 'visastrike', 'brand_b' | Yes |
| `status` | `ENUM('active', 'archived')` | | Yes |
| `commission_type`| `ENUM('percentage', 'flat')` | | |
| `commission_value` | `DECIMAL(10,2)` | The rate or flat amount | |
| `commission_basis`| `ENUM('deposit_only', 'full_order')` | Default: `full_order` | |
| `start_date` | `DATE` | | |
| `end_date` | `DATE` | | |

**`vs_referral_events`**
| Column | Type | Description | Index |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | Primary Key | PK |
| `agent_id` | `BIGINT` | FK to `vs_agents.id` | Yes |
| `campaign_id` | `BIGINT` | FK to `vs_campaigns.id` (nullable) | Yes |
| `customer_ip` | `VARCHAR(45)` | | |
| `user_agent` | `TEXT` | Browser/device info | |
| `http_referer` | `VARCHAR(2048)`| | |
| `utm_params` | `JSON` | UTM source, medium, etc. | |
| `created_at` | `TIMESTAMP` | | |

**`vs_orders`**
| Column | Type | Description | Index |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | Primary Key | PK |
| `order_ref` | `VARCHAR(100)` | WooCommerce Order ID | Yes (Unique) |
| `parent_order_ref`| `VARCHAR(100)`| Links balance payment to deposit order | Yes |
| `order_type` | `ENUM('deposit', 'balance')` | | |
| `order_total` | `DECIMAL(10,2)` | | |
| `customer_email`| `VARCHAR(255)` | For fraud checks, not shown to agent | Yes |
| `created_at` | `TIMESTAMP` | | |

**`vs_commission_ledger`**
| Column | Type | Description | Index |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | Primary Key | PK |
| `agent_id` | `BIGINT` | FK to `vs_agents.id` | Yes |
| `order_id` | `BIGINT` | FK to `vs_orders.id` | Yes |
| `campaign_id` | `BIGINT` | FK to `vs_campaigns.id` | Yes |
| `commission_amount`| `DECIMAL(10,2)`| | |
| `base_amount` | `DECIMAL(10,2)` | The order value used for calculation | |
| `status` | `ENUM('pending', 'approved', 'paid', 'reversed')`| See logic section | Yes |
| `payout_id` | `BIGINT` | FK to `vs_payouts.id` (nullable) | Yes |
| `notes` | `TEXT` | e.g., "Reversed due to chargeback" | |
| `created_at` | `TIMESTAMP` | | |
| `updated_at` | `TIMESTAMP` | | |

**`vs_payouts`**
| Column | Type | Description | Index |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | Primary Key | PK |
| `processed_by`| `BIGINT` | FK to `wp_users.id` (Finance role) | Yes |
| `payout_date` | `TIMESTAMP` | | |
| `total_amount`| `DECIMAL(10,2)`| | |
| `receipt_url` | `VARCHAR(2048)`| Link to payment confirmation | |
| `notes` | `TEXT` | e.g., "Q4 2024 Payout Batch" | |

**`vs_audit_log`**
| Column | Type | Description | Index |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | Primary Key | PK |
| `user_id` | `BIGINT` | FK to `wp_users.id` (who made the change) | Yes |
| `event_type` | `VARCHAR(100)` | e.g., 'agent.approved', 'commission.reversed' | Yes |
| `object_type` | `VARCHAR(50)` | e.g., 'agent', 'campaign' | |
| `object_id` | `BIGINT` | ID of the affected object | Yes |
| `before_state`| `JSON` | State before change | |
| `after_state` | `JSON` | State after change | |
| `created_at` | `TIMESTAMP` | | |

---

### 3. Roles & Permissions (RBAC)

| Role | Capabilities | Data Visibility |
| :--- | :--- | :--- |
| **Admin** | Full system control. Can perform all actions of other roles. Can manage plugin settings. | All data. |
| **Affiliate Manager** | - Approve/Disable/Ban Agents.<br>- Create/Edit Campaigns.<br>- View all reports.<br>- Manually approve or reverse commissions.<br>- View audit logs. | All affiliate-related data. Can see customer order refs but not PII. |
| **Finance** | - Approve commissions for payout.<br>- Create and export Payout batches (CSV).<br>- Reconcile payouts by marking them as "Paid".<br>- View commission and payout reports. | Sees Agent payout details, commission amounts, and payout history. Cannot edit campaigns or agents. |
| **Support Desk** | - View agent profiles and referral history to answer queries.<br>- Cannot edit any data. | Read-only access to Agent profiles, commission ledger, and order references. Cannot see customer PII or payout details. |
| **Referral Agent** | - Access to their personal front-end portal.<br>- View their own dashboard, transactions, and payout history.<br>- Generate referral links.<br>- Edit their own profile/payout details. | **Strict Data Minimization:** Sees only their own data. For conversions, they can see `order_ref` (anonymized), `date`, `commission_amount`, and `status`. **They can NOT see customer name, email, phone, or specific products purchased.** |

---

### 4. UX/UI Spec

#### A) Referral Agent Portal (Mobile-First Frontend)

*   **Login/Registration:**
    *   Fields: Full Name, WhatsApp Number, Email, Password.
    *   Flow: Register -> `pending_approval` status -> Email notification -> Admin approves -> Approved email -> Agent can log in.
*   **Dashboard (Default View):**
    *   **KPIs (Date filter: 7d, 30d, 90d, All):** Clicks, Leads (optional), Conversions (Deposits Paid), Pending Commission (KES), Approved Commission (KES), Total Paid (KES).
    *   **Referral Link:** Prominently displayed unique referral link.
    *   **Buttons:** Copy Link, Share on WhatsApp, Get QR Code.
*   **Referral Tools Page:**
    *   Campaign Selector (Dropdown): Choose a campaign to append to the link.
    *   Link Generator: Displays final link with campaign params.
    *   Coupon Code Display: Shows their unique coupon code.
*   **Profile Page:**
    *   Fields (editable): Full Name, Payout Method (Bank/M-PESA), Payout Details (conditional fields), Tax ID.
    *   Fields (read-only): Email, WhatsApp Number, Referral Code.
*   **Transactions Page:**
    *   A filterable, searchable list of all their commissions from `vs_commission_ledger`.
    *   Columns: Date, Order Ref, Status (`Pending`, `Approved`, `Paid`, `Reversed`), Amount.
*   **Payouts Page:**
    *   A list of all payouts from `vs_payouts`.
    *   Columns: Payout Date, Amount, Status (`Paid`).
*   **Support Page:**
    *   Simple FAQ accordion.
    *   Contact form or link to WhatsApp support channel.

#### B) Admin Back Office (WP Admin Area)

*   **Agents List View:**
    *   Table of all agents from `vs_agents`.
    *   Columns: Name, WhatsApp, Status, Pending Commission, Total Earned.
    *   Actions: Approve, Disable, Ban, View Profile.
*   **Agent Profile View (Admin):**
    *   All agent fields, editable by Admin/Affiliate Manager.
    *   Tabs for: Commissions, Clicks, Payouts.
*   **Campaign Manager:**
    *   CRUD interface for `vs_campaigns`.
    *   Fields: Name, Sub-brand, Status, Commission Rules, Dates.
*   **Commission Approval Workflow:**
    *   A list of all commissions with `Pending` status.
    *   Filters: Agent, Date Range, Campaign.
    *   Bulk Actions: Approve, Reject/Reverse.
*   **Payouts View:**
    *   Button: "Create Payout Batch".
    *   Modal: Select date range for `Approved` commissions.
    *   Action: Generates a CSV export for payment processing.
    *   Table of past payouts with option to mark as paid and upload receipt.
*   **Fraud Monitoring View:**
    *   Dashboard flagging suspicious activity (e.g., high click/low conversion, IP mismatches, self-referral attempts).

---

### 5. Commission Logic

*   **Default Commission Rule:**
    1.  Customer pays **deposit** on an order via a referral link or coupon.
    2.  A commission record is created in `vs_commission_ledger` with `status: 'pending'`. The amount is calculated based on the `commission_basis` rule of the active campaign (e.g., % of *full order value*).
    3.  Customer pays the **balance**.
    4.  The system identifies the balance payment, and the commission `status` is updated to `'approved'`.
*   **Cooling Period (Alternative):** If balance payment is not tracked, an `approved` status can be triggered automatically `X` days after the deposit, where `X` is a configurable setting (Default: `7 days`).
*   **Commission Basis Options (per campaign):**
    *   `deposit_only`: Commission is calculated *only* on the 50% deposit amount. It becomes `approved` immediately after the cooling period.
    *   `full_order`: Commission is calculated on the 100% order value. It becomes `approved` only after the balance is paid. **(Default)**
*   **Event Handling:**
    *   **Refund/Chargeback:** Affiliate Manager or Finance manually finds the commission and changes its `status` to `'reversed'`. This is logged in the audit trail. The amount is deducted from the agent's next payout.
    *   **Manual Orders:** Admin/Support can manually assign a referral to an order created in the backend by selecting the Referral Agent.
    *   **Coupon Stacking:** **Not allowed.** If an affiliate coupon is used, other discount coupons should be disabled. The affiliate coupon has priority.
*   **Cookie Duration:** **30 days**.

---

### 6. Referral Tracking

*   **Link Format:** `https://visastrike.com/pricing/?ref={agent_id}&campaign={campaign_id}&utm_source=affiliate&utm_medium=whatsapp`
    *   `ref`: The unique agent referral code (from `vs_agents.referral_code`).
    *   `campaign`: Optional campaign ID.
*   **Tracking Mechanism:**
    1.  On incoming request, check for `?ref=` parameter.
    2.  If present, store `agent_id` in a first-party cookie named `vs_affiliate_ref` with a 30-day expiry.
    3.  Also store it in `sessionStorage` to survive page reloads within a session.
    4.  On WooCommerce checkout, check for the `vs_affiliate_ref` cookie.
    5.  **Priority:** Before checking the cookie, check if an affiliate coupon was used. The coupon agent ID always wins.
    6.  The `agent_id` is saved as meta-data against the WooCommerce order.
*   **Server-Side Tracking:** The logic to read the cookie/coupon and attach the `agent_id` to the order happens server-side (in PHP/WordPress hooks) to prevent it from being blocked by ad blockers.

#### Example Event Payloads (JSON)

*   **Click Event (`vs_referral_events`):**
    ```json
    {
      "agent_id": 123,
      "campaign_id": 45,
      "customer_ip": "197.232.80.10",
      "user_agent": "Mozilla/5.0 (iPhone; ...)",
      "http_referer": "https://m.facebook.com/",
      "utm_params": { "source": "affiliate", "medium": "whatsapp" }
    }
    ```
*   **Conversion Event (Server-side creation of `vs_commission_ledger` record):**
    ```json
    {
      "agent_id": 123,
      "order_id": 789,
      "campaign_id": 45,
      "commission_amount": "8500.00",
      "base_amount": "85000.00",
      "status": "pending",
      "notes": "Commission on deposit for order #WC-5501"
    }
    ```

---

### 7. Fraud & Abuse Controls

*   **Self-Referral:** On checkout, compare customer email and IP address with the agent's profile email and recent login IPs. Flag for manual review if they match.
*   **Click Spikes:** Monitor `vs_referral_events` for an abnormally high number of clicks from a single IP or agent in a short period. Trigger an admin notification.
*   **VPN/Geo Anomalies:** Log the GeoIP country for both clicks and conversions. Flag for review if a click originates far outside Kenya but the purchase IP is local, or vice-versa.
*   **Manual Review Flags:** Automatically flag commissions for manual review if:
    *   Conversion happens < 1 minute after click.
    *   The agent is new and has > 5 conversions in their first 24 hours.
*   **Payout Threshold:** A minimum payout balance (e.g., KES 5,000) must be met before a payout is processed to reduce administrative overhead.

---

### 8. Notifications & Automations

| Trigger | Recipient | Channel | Subject/Template |
| :--- | :--- | :--- | :--- |
| New Agent Registration | Admin | Email | **Subject:** New Agent Application: {Agent Name}<br>**Body:** A new agent has applied. Review their application in the admin dashboard. |
| Agent Approved | Agent | Email | **Subject:** Welcome to the VisaStrike Affiliate Program!<br>**Body:** Your account is approved! Log in to your dashboard to get your referral link. |
| Referral Conversion | Agent | Email | **Subject:** You've earned a new commission!<br>**Body:** Congratulations! A new referral has converted. Commission Amount: KES {amount}. Status: Pending. |
| Payout Sent | Agent | Email | **Subject:** Your Payout is on its way!<br>**Body:** We've sent a payout of KES {amount} to your registered account. It should reflect in 1-2 business days. |
| Suspicious Activity | Admin | Email | **Subject:** [ALERT] Suspicious Affiliate Activity Detected<br>**Body:** Agent {Agent Name} has been flagged for {reason}. Please review. |

---

### 9. Reports & Exports

*   **Agent Performance Report (UI & CSV):**
    *   Columns: Agent Name, Clicks, Conversions, Conversion Rate, Deposit Value, Balance Value, Total Commission (Pending, Approved).
*   **Campaign ROI Report (UI & CSV):**
    *   Columns: Campaign Name, Brand, Clicks, Conversions, Total Commission Paid, Total Sales Value.
*   **Payout Reconciliation Report (CSV Export Only):**
    *   Required for Finance to process payments.
    *   Columns: Agent ID, Agent Name, Payout Method, Payout Details (e.g., Account Number/Paybill), Total Payout Amount.
*   **Tax/Supporting Docs:**
    *   At year-end, provide each agent with a downloadable summary of `Total Paid` commissions for their tax records.

---

### 10. Implementation Plan (WordPress-first)

This is a complex build. A hybrid approach is recommended to balance speed and custom requirements.

**Recommended Path: Option A - Mature Plugin + Customization**

Start with a powerful, extensible affiliate plugin like **Solid Affiliate** or **AffiliateWP**. These provide the core tracking, agent portal, and admin views. We will then build custom functionality on top to handle the specific business logic. A full custom build (Option B) would be too slow and costly for an initial launch.

#### Step-by-Step Tasks

1.  **Phase 1: Foundation & Core Setup (Sprint 1-2)**
    *   **Task:** Install and configure WooCommerce + WooCommerce Deposits & Partial Payments plugin.
    *   **Task:** Install and configure `Solid Affiliate` (or AffiliateWP).
    *   **Task:** Set up basic agent registration and the default affiliate portal.
    *   **AC:** Admins can add products. Customers can pay a 50% deposit at checkout. An agent can register and get a basic referral link.
    *   **Test:** A referral click is tracked and a basic commission is generated on a full (non-deposit) order.

2.  **Phase 2: Custom Commission Logic (Sprint 3-4)**
    *   **Task:** Develop a custom module to intercept the default commission creation.
    *   **Task:** Implement the `pending` status logic. When a WooCommerce deposit order is completed, create a commission in the affiliate plugin's table but mark it as `pending` (may require a custom status).
    *   **Task:** Develop a listener for when the balance payment order is completed (`woocommerce_order_status_completed`). This listener should find the original `pending` commission and update its status to `approved` (or the plugin's equivalent, e.g., 'unpaid').
    *   **AC:** A commission is correctly marked `pending` on deposit and `approved` on balance payment.
    *   **Test:** Create a deposit order via referral. Verify commission is `pending`. Pay for the order balance. Verify commission becomes `approved`.

3.  **Phase 3: Roles & Payouts (Sprint 5)**
    *   **Task:** Configure custom user roles (Affiliate Manager, Finance, Support) using a plugin like `User Role Editor`.
    *   **Task:** Customize admin menu visibility to restrict access per role.
    *   **Task:** Develop a custom payout export feature for the Finance role that generates the required CSV from `approved` commissions.
    *   **AC:** Finance role can see and export a list of payable commissions. Affiliate Manager can approve agents but not see the payout screen.
    *   **Test:** Log in as each role and verify access restrictions. Generate a payout CSV and validate its contents.

4.  **Phase 4: Frontend Portal & Fraud (Sprint 6-7)**
    *   **Task:** Customize the front-end affiliate portal templates to match the mobile-first UX spec (KPIs, WhatsApp sharing).
    *   **Task:** Implement the coupon-overrides-cookie logic.
    *   **Task:** Implement the self-referral detection logic.
    *   **Task:** Build the admin notifications for suspicious activity.
    *   **AC:** Agent dashboard is mobile-friendly and shows correct KPIs. Using a coupon correctly attributes the sale. Self-referrals are flagged.
    *   **Test:** Test the agent portal on a mobile device. Test coupon attribution. Attempt a self-referral and check for the admin flag.

#### Performance & Privacy Considerations
*   **Performance:** All custom database tables (`vs_*`) must have proper indexing as defined in the data model. Defer loading of affiliate scripts on non-essential pages. Use object caching (e.g., Redis) for WordPress to reduce database load.
*   **Privacy:** Adhere to GDPR/POPIA best practices. Provide a clear privacy notice during agent registration. Ensure data minimization is strictly enforced in the agent portal (no customer PII). All data should be encrypted in transit (SSL) and at rest. Log access to sensitive data in the `vs_audit_log`.

