# Program lifecycle

How a program moves through UPMS, from creation to beneficiary verification, and which screens and API calls are involved. For who is allowed to do what, see [User roles](user-roles.md).

- [Program status](#program-status)
- [Creating a program](#creating-a-program)
- [Managing a program](#managing-a-program)
- [Working with beneficiaries](#working-with-beneficiaries)
- [API calls used](#api-calls-used)

## Program status

Admins and program admins review programs and decide whether they go ahead.

```mermaid
stateDiagram-v2
    [*] --> Pending: Program created
    Pending --> Approved: Approve
    Pending --> Rejected: Reject
    Approved --> Rejected: Reject
    Rejected --> Approved: Approve
```

- The **Update Status** dialog only offers the transitions shown above.
- **Status can no longer be changed once the program's start date has passed.** The buttons are disabled.
- The dashboard also reports other states, such as *Closed*. Those are managed by the backend. The frontend does not offer a button for them.

## Creating a program

Admins and program admins create programs with a three-step form (**Programs → Add Program**).

```mermaid
flowchart LR
    A["<b>1. Basic information</b><br/>name, description,<br/>start and end dates"]
    B["<b>2. Coordinators and integrators</b><br/>optional: can be added later"]
    C["<b>3. Products and beneficiaries</b><br/>upload CSV files"]
    D(["Program created"])

    A --> B --> C --> D
```

The form validates each step before you can continue. When you submit, the files and details are sent together as one request (`POST /programs`).

**CSV files.** These examples, filled with made-up data, show the columns for each file:

| File | Example |
| --- | --- |
| Citizens | [citizens.png](../public/sample-files/citizens.png) |
| Beneficiaries | [beneficiaries-sample.png](../public/sample-files/beneficiaries-sample.png) |
| Products | [products.png](../public/sample-files/products.png) |
| Coordinators | [coordinators.png](../public/sample-files/coordinators.png) |
| Integrators | [integrators.png](../public/sample-files/integrators.png) |

The backend parses these files, so it has the final say on the format. If a file is missing, an admin can add it later with **Upload missing files**.

## Managing a program

Click a program in the table to open its details. From there, depending on your role:

| To do this | Where | Who can |
| --- | --- | --- |
| Edit name, description and dates | Program details, Basic info | Admin, Program Admin |
| Approve or reject | Actions, Update Status | Admin, Program Admin |
| Add or remove **coordinators** | Details, Coordinators tab | Admin, Program Admin |
| Add or remove **integrators** | Details, Integrators tab | Admin, Program Admin |
| Add, edit or remove **products** | Details, Products tab | Admin, Program Admin |
| Upload missing files | Actions | Admin |
| See the program's audit log | Actions | Admin, Program Admin |
| View everything above, read-only | Program details | Coordinator, Viewer |

Removing a coordinator or integrator asks for confirmation first. The people you can add are filtered to exclude anyone already assigned.

## Working with beneficiaries

Open a program, then select a beneficiary in the table to open the side panel.

```mermaid
flowchart TD
    OPEN[Open a program] --> TABLE[Beneficiary table]
    TABLE -->|"Import CSV"| IMPORT[Add many beneficiaries at once]
    TABLE -->|"Add"| ADD[Add one beneficiary]
    TABLE -->|"Select a row"| PANEL[Beneficiary panel]

    PANEL --> EDIT["Edit personal details<br/>(UIN / VID)"]
    PANEL --> SUB["Manage subsidies"]
    PANEL --> VER["Verify identity"]

    SUB --> S1[Add a product with a discount percentage]
    SUB --> S2[Change a discount percentage]
    SUB --> S3[Remove a subsidy]

    VER --> V1[Face match]
    VER --> V2[MOSIP biometric]
    VER --> V3[Manual review]
```

- **Subsidies** link a beneficiary to a program product with a discount percentage. A beneficiary can have several.
- **Verification** records that the person was confirmed for this program. The three methods are explained in [Architecture: Verifying a beneficiary](architecture.md#verifying-a-beneficiary).
- Admins and program admins can do everything in this section. Coordinators can do everything except edit a beneficiary's personal details (UIN / VID). Viewers can open the panel but are meant to only read it. See [User roles](user-roles.md#beneficiaries).

## API calls used

All requests go to the API Gateway through RTK Query (see `lib/features/program/programApi.js`).

| Action | Request |
| --- | --- |
| List programs | `GET /programs` |
| Create a program | `POST /programs` (multipart form) |
| Edit a program | `PATCH /programs/:id` |
| Change status | `PATCH /programs/:id/updates` |
| Assign coordinators | `PATCH /programs/:id/coordinators` |
| Assign integrators | `PATCH /programs/:id/integrators` |
| Update products | `PATCH /programs/:id/products` |
| Upload missing files | `PATCH /programs/:id/files` |
| List beneficiaries | `GET /programs/:id/beneficiaries` |
| Import beneficiaries | `PATCH /programs/:id/import-beneficiaries?action=add` |
| Add a beneficiary subsidy | `POST /programs/:id/beneficiary-subsidy` |
| Update a beneficiary subsidy | `PATCH /programs/:id/beneficiary-subsidy` |
| Remove a beneficiary | `DELETE /programs/beneficiary/:beneficiaryId` |
| Verify manually | `PATCH /programs/:id/citizen/:uin` |
| Verify by face | `POST /programs/:id/verify-face` |
| Enroll a face | `POST /citizens/onboard-face` |

The gateway's own Swagger documentation (`/api-docs` on the gateway) is the source of truth for request and response shapes.
