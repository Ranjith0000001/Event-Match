# Test User Credentials

## 🔐 Password for All Accounts
**Password:** `Test@123`

---

## 👥 Regular Users (5 Users)

These users can access:
- Dashboard
- Event Requirement
- Invite Responses

| # | Name | Email | Phone | Role | User Type |
|---|------|-------|-------|------|-----------|
| 1 | John Doe | user1@test.com | 9876543210 | USER | USER |
| 2 | Jane Smith | user2@test.com | 9876543211 | USER | USER |
| 3 | Bob Johnson | user3@test.com | 9876543212 | USER | USER |
| 4 | Alice Brown | user4@test.com | 9876543213 | USER | USER |
| 5 | Charlie Wilson | user5@test.com | 9876543214 | USER | USER |

**Login Example:**
- Email: `user1@test.com`
- Password: `Test@123`

---

## 🏪 Vendor Users (5 Vendors)

These users can access:
- Dashboard
- Event Request
- Vendor Profile

| # | Business Name | Email | Phone | Role | User Type |
|---|---------------|-------|-------|------|-----------|
| 1 | Royal Events | vendor1@test.com | 9876543220 | ADMIN | VENDOR |
| 2 | Dream Weddings | vendor2@test.com | 9876543221 | ADMIN | VENDOR |
| 3 | Corporate Solutions | vendor3@test.com | 9876543222 | ADMIN | VENDOR |
| 4 | Party Planners | vendor4@test.com | 9876543223 | ADMIN | VENDOR |
| 5 | Event Masters | vendor5@test.com | 9876543224 | ADMIN | VENDOR |

**Login Example:**
- Email: `vendor1@test.com`
- Password: `Test@123`

---

## 🔑 Admin Account

| Field | Value |
|-------|-------|
| Email | admin@vendorai.com |
| Password | Admin123! |
| Role | SUPER_ADMIN |
| Access | All features |

---

## 📝 How to Use

1. **Start Backend:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Open Browser:**
   - Go to `http://localhost:3000`
   - Login with any of the credentials above

4. **Test Different Roles:**
   - Login as User → See only User menus
   - Login as Vendor → See only Vendor menus
   - Login as Admin → See all menus

---

## 🎯 Role-Based Access Summary

### SUPER_ADMIN (admin@vendorai.com)
- ✅ All menus visible
- ✅ Can manage Event Names
- ✅ Can manage Themes
- ✅ Full access

### USER (user1@test.com - user5@test.com)
- ✅ Dashboard
- ✅ Event Requirement
- ✅ Invite Responses
- ❌ Event Request (hidden)
- ❌ Master menus (hidden)

### VENDOR (vendor1@test.com - vendor5@test.com)
- ✅ Dashboard
- ✅ Event Request
- ✅ Vendor Profile
- ❌ Event Requirement (hidden)
- ❌ Invite Responses (hidden)
- ❌ Master menus (hidden)

---

## 📊 Database Info

- **Total Users Created:** 11 (1 admin + 5 users + 5 vendors)
- **Database:** PostgreSQL
- **Port:** 5432
- **All passwords hashed with bcrypt (10 rounds)**

---

## 🐛 Troubleshooting

If you get 401 errors:
1. Clear browser localStorage: `localStorage.clear()`
2. Refresh the page
3. Login again with fresh credentials

If pages don't load:
1. Make sure backend is running on port 5000
2. Make sure frontend is running on port 3000
3. Check browser console for errors