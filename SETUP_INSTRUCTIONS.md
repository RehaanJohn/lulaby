# Lulaby - Gmail AI Assistant 🔒

## Security & Authentication Setup Complete! ✅

Your app now has:
- ✅ Firebase Authentication (Email/Password + Google Sign-in)
- ✅ Secure user login/logout
- ✅ Protected routes (must login to access Gmail features)
- ✅ Fixed OAuth redirect URI configuration

---

## 🚨 CRITICAL: Fix Google OAuth Redirect URI

You're getting the `redirect_uri_mismatch` error because Google Cloud Console doesn't have the correct redirect URI registered.

### Steps to Fix:

1. **Go to Google Cloud Console:**
   - Visit: https://console.cloud.google.com/
   - Select your project

2. **Navigate to OAuth Settings:**
   - Go to "APIs & Services" → "Credentials"
   - Click on your OAuth 2.0 Client ID

3. **Add Authorized Redirect URIs:**
   Add BOTH of these URIs:
   ```
   http://localhost:3000/api/gmail/callback
   https://your-production-domain.com/api/gmail/callback
   ```

4. **Save Changes** and wait 5 minutes for propagation

---

## 🔑 Enable Firebase Authentication Methods

1. **Go to Firebase Console:**
   - Visit: https://console.firebase.google.com/
   - Select project: `herdle-e153f`

2. **Enable Authentication:**
   - Go to "Authentication" → "Sign-in method"
   - Enable "Email/Password"
   - Enable "Google" sign-in provider
   
3. **For Google Sign-in Provider:**
   - Add your project support email
   - Save changes

---

## 🚀 Running the App

```bash
npm run dev
```

Then visit: http://localhost:3000

### Flow:
1. User lands on app → Redirected to `/login`
2. User signs up or logs in with email/password or Google
3. User is authenticated with Firebase
4. User can then connect Gmail account
5. User can chat with AI about their emails

---

## 📁 Files Created/Modified

**New Files:**
- `/lib/firebase.ts` - Firebase configuration
- `/lib/AuthContext.tsx` - Authentication context provider
- `/app/login/page.tsx` - Login/Signup page

**Modified Files:**
- `/app/layout.tsx` - Added AuthProvider
- `/app/page.tsx` - Added authentication checks and logout
- `/app/api/gmail/auth/route.ts` - Fixed redirect URI
- `/app/api/gmail/callback/route.ts` - Fixed redirect URI
- `/lib/gmail.ts` - Fixed redirect URI
- `/.env` - Organized environment variables

---

## 🔐 Security Features

1. **Firebase Authentication:**
   - Email/Password authentication
   - Google OAuth sign-in
   - Password reset functionality
   - Persistent sessions

2. **Protected Routes:**
   - Users must be logged in to access the main app
   - Gmail OAuth tokens are associated with authenticated users
   - Logout clears all sessions

3. **Secure Configuration:**
   - Environment variables for all sensitive data
   - Client-side and server-side validation

---

## 🐛 Troubleshooting

### Still getting redirect_uri_mismatch?
- Double-check the redirect URI in Google Cloud Console
- Wait 5-10 minutes after saving changes
- Clear browser cache
- Make sure URI exactly matches: `http://localhost:3000/api/gmail/callback`

### Firebase errors?
- Ensure authentication methods are enabled in Firebase Console
- Check that Firebase config in `.env` is correct
- Verify the project ID matches your Firebase project

### Can't login?
- Check browser console for errors
- Ensure Firebase credentials are correct
- Try incognito mode to rule out cache issues

---

## 📝 Environment Variables

Your `.env` file should contain:

```env
# Google OAuth Credentials
CLIENT_ID=your-client-id
CLIENT_SECRET=your-client-secret

# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-auth-domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-storage-bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your-measurement-id

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 🎉 Next Steps

1. Fix the Google OAuth redirect URI (critical!)
2. Enable Firebase authentication methods
3. Test login flow
4. Test Gmail connection
5. Deploy to production (update redirect URIs for production domain)

---

## 📚 Additional Resources

- [Firebase Auth Docs](https://firebase.google.com/docs/auth)
- [Google OAuth 2.0 Docs](https://developers.google.com/identity/protocols/oauth2)
- [Next.js Authentication](https://nextjs.org/docs/authentication)

---

**Need help?** Check the console for error messages and ensure all steps above are completed.
