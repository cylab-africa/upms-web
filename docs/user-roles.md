# User roles

UPMS has four roles. Each role gets its own home page, its own navigation menu, and a different set of actions. This page lists what each role sees and can do in the frontend.

> **The backend is the authority.** The frontend hides or disables actions that a role can't use, but the API Gateway enforces permissions on every request. See [Architecture: Route protection](architecture.md#route-protection).

- [How a user lands in their area](#how-a-user-lands-in-their-area)
- [Roles at a glance](#roles-at-a-glance)
- [What each role can do](#what-each-role-can-do)
- [Navigation menu by role](#navigation-menu-by-role)

## How a user lands in their area

After sign-in, the role returned by the backend decides which area of the app the user is sent to. Pages for each role live in their own folder.

```mermaid
flowchart LR
    LOGIN([Sign in]) --> R{Role from backend}
    R -->|admin| A["/admin"]
    R -->|"event_admin"| P["/program_admin"]
    R -->|coordinator| C["/coordinator"]
    R -->|viewer| V["/viewer"]
```

> **Naming note:** in the backend, the **Program Admin** role is called `event_admin`, a name kept from earlier versions of the system. The frontend maps it to the `/program_admin` area.

Visiting another role's URL does not work. Each page checks the signed-in user's role and sends the user away if it doesn't match.

## Roles at a glance

| Role | Home | In one line |
| --- | --- | --- |
| **Admin** | `/admin` | Full control of programs, people, integrators and logs. |
| **Program Admin** | `/program_admin` | Creates and manages programs and their teams. |
| **Coordinator** | `/coordinator` | Works with beneficiaries in the programs they are assigned to. |
| **Viewer** | `/viewer` | Looks, but cannot change anything. |

## What each role can do

✅ can do · 👁 view only · ➖ not available

### Programs

| Action | Admin | Program Admin | Coordinator | Viewer |
| --- | :---: | :---: | :---: | :---: |
| See the program list and details | ✅ | ✅ | ✅ | 👁 |
| Create a program | ✅ | ✅ | ➖ | ➖ |
| Edit program details | ✅ | ✅ | ➖ | ➖ |
| Approve or reject a program | ✅ | ✅ | ➖ | ➖ |
| Assign coordinators and integrators | ✅ | ✅ | ➖ | ➖ |
| Manage products | ✅ | ✅ | ➖ | ➖ |
| Upload missing files | ✅ | ➖ | ➖ | ➖ |
| View a program's audit log | ✅ | ✅ | ➖ | ➖ |

### Beneficiaries

| Action | Admin | Program Admin | Coordinator | Viewer |
| --- | :---: | :---: | :---: | :---: |
| View beneficiaries and subsidies | ✅ | ✅ | ✅ | 👁 |
| Add or import beneficiaries | ✅ | ✅ | ✅ | ➖ |
| Edit personal details (UIN / VID) | ✅ | ✅ | ➖ | ➖ |
| Add, edit or remove subsidies | ✅ | ✅ | ✅ | ➖ (see note) |
| Verify identity (face, MOSIP, manual) | ✅ | ✅ | ✅ | ➖ |
| Enroll a face | ✅ | ✅ | ✅ | ➖ |

> **Note on viewers.** The frontend hides the personal-details editor from coordinators and viewers, but the subsidy controls in the beneficiary panel are not hidden by role in the UI. A viewer who tries to change a subsidy is stopped by the API Gateway, not by the interface. Hiding those controls for viewers is a known improvement to make.

### People and system

| Area | Admin | Program Admin | Coordinator | Viewer |
| --- | :---: | :---: | :---: | :---: |
| Admins | ✅ | ➖ | ➖ | 👁 |
| Program admins | ✅ | ➖ | ➖ | 👁 |
| Coordinators | ✅ | ✅ | ➖ | 👁 |
| Viewers | ✅ | ➖ | ➖ | 👁 |
| Integrators | ✅ | ✅ | ➖ | 👁 |
| Citizens | ✅ | ➖ | ➖ | 👁 |
| Audit logs | ✅ | ➖ | ➖ | 👁 |
| Dashboard | ✅ | ✅ | ✅ | 👁 |

> **Reports.** Report pages exist at `/admin/reports` and `/program_admin/reports`, but are not currently linked from the navigation menu. They can be reached by URL.

Which programs appear in a user's list is decided by the backend for the signed-in user.

## Navigation menu by role

| Menu item | Admin | Program Admin | Coordinator | Viewer |
| --- | :---: | :---: | :---: | :---: |
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Programs | ✅ | ✅ | ✅ | ✅ |
| Admins | ✅ | | | ✅ |
| Program Admins | ✅ | | | ✅ |
| Coordinators | ✅ | ✅ | | ✅ |
| Viewers | ✅ | | | ✅ |
| Integrators | ✅ | ✅ | | ✅ |
| Citizens | ✅ | | | ✅ |
| Audit Logs | ✅ | | | ✅ |

The menu is built in `components/NavDrawer/NavDrawer.jsx`. To change what a role sees, start there and in that role's folder under `pages/`.
