# 🔑 Gemini API Key Troubleshooting Guide

## Current Error
```
❌ All models failed. Tried: gemini-1.5-flash-latest, gemini-1.5-flash, 
gemini-1.5-pro-latest, gemini-1.5-pro, gemini-pro. 
Please check your API key and internet connection.
```

---

## 🚀 Quick Fix (Most Common Solution)

### The API key might be invalid, expired, or have restrictions.

**Solution: Get a Fresh API Key**

1. Go to **[Google AI Studio](https://aistudio.google.com/app/apikey)**
2. Click **"Create API Key"**
3. Select **"Create API key in new project"** (recommended)
4. Copy the new key (starts with `AIza...`)
5. Open `API_KEY_DIAGNOSTIC.html` in your browser
6. Paste the key and click **"Test This Key"**
7. If it works, click **"Save & Use This Key"**
8. Manually update `frontend/js/config.js`:
   ```javascript
   GEMINI_API_KEY: 'YOUR_NEW_KEY_HERE',
   ```

---

## 🔍 Diagnostic Steps

### Step 1: Test Your Current Key

Open `API_KEY_DIAGNOSTIC.html` in your browser and click "Check Current Key"

**Expected Result:**
- ✅ Key format valid (starts with AIza)
- ✅ At least one model works

**If Failed:** Proceed to Step 2

---

### Step 2: Verify API is Enabled

The Generative Language API must be enabled in your Google Cloud project.

**How to Enable:**

1. Go to: https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com
2. Make sure you're in the correct project (check top dropdown)
3. Click **"Enable"** button
4. Wait 1-2 minutes for activation
5. Test again

**Common Issue:** If you see "API not enabled" error, this is the fix.

---

### Step 3: Remove API Restrictions

API keys can have restrictions that block requests.

**How to Remove Restrictions:**

1. Go to: https://console.cloud.google.com/apis/credentials
2. Find your API key in the list
3. Click the **Edit** icon (pencil)
4. Under **"Application restrictions"**:
   - Select **"None"** (for testing)
5. Under **"API restrictions"**:
   - Select **"Don't restrict key"** (for testing)
6. Click **"Save"**
7. Wait 1-2 minutes
8. Test again

**Security Note:** After testing, you can add back restrictions for production use.

---

### Step 4: Check Quota Limits

Free tier has limits. You might have exceeded them.

**How to Check:**

1. Go to: https://console.cloud.google.com/apis/api/generativelanguage.googleapis.com/quotas
2. Check "Requests per minute" and "Requests per day"
3. If exceeded, wait for reset (usually daily at midnight UTC)

**Free Tier Limits:**
- 60 requests per minute
- 1,500 requests per day

**Solution if Exceeded:**
- Wait for quota reset
- Enable billing for higher limits
- Use a different API key/project

---

### Step 5: Test Network Connection

**Browser Console Test:**

1. Open browser console (F12)
2. Go to "Network" tab
3. Try sending a message in CourtMate
4. Look for requests to `generativelanguage.googleapis.com`
5. Check the response

**Common Network Issues:**

1. **CORS Error** (when using file:// URLs)
   - **Solution:** Run a local web server
   - Command: `python -m http.server 8000`
   - Then open: `http://localhost:8000`

2. **Firewall Blocking**
   - **Solution:** Check firewall settings
   - Allow connections to `generativelanguage.googleapis.com`

3. **No Internet**
   - **Solution:** Check your internet connection
   - Try opening https://google.com

---

## 🛠️ Common Error Messages & Solutions

### Error: "API key not valid"

**Cause:** The API key is invalid, expired, or doesn't exist.

**Solution:**
1. Get a new key at [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Test it with `API_KEY_DIAGNOSTIC.html`
3. Update `frontend/js/config.js`

---

### Error: "API not enabled"

**Cause:** Generative Language API is not enabled in your project.

**Solution:**
1. Go to [Generative Language API](https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com)
2. Click "Enable"
3. Wait 1-2 minutes
4. Test again

---

### Error: "Permission denied" or "403 Forbidden"

**Cause:** API key has restrictions or lacks permissions.

**Solution:**
1. Go to [API Credentials](https://console.cloud.google.com/apis/credentials)
2. Edit your API key
3. Remove all restrictions (for testing)
4. Save and wait 1-2 minutes

---

### Error: "Quota exceeded" or "429 Too Many Requests"

**Cause:** You've exceeded the free tier limits.

**Solution:**
1. Wait for quota reset (daily at midnight UTC)
2. Check quota at [API Quotas](https://console.cloud.google.com/apis/api/generativelanguage.googleapis.com/quotas)
3. Enable billing for higher limits

---

### Error: "Model not found" or "404"

**Cause:** Model name is incorrect or not available.

**Solution:**
- This should be handled automatically by fallback system
- If you see this, the fallback system is working
- Check console for "✅ Successfully using model: ..."

---

### Error: "Network error" or "Failed to fetch"

**Cause:** Network connectivity issue or CORS.

**Solution:**
1. Check internet connection
2. If using file:// URLs, run a local server:
   ```bash
   python -m http.server 8000
   ```
3. Open `http://localhost:8000` instead

---

## 📋 Verification Checklist

Use this checklist to verify everything is set up correctly:

- [ ] API key starts with "AIza"
- [ ] API key is at least 39 characters long
- [ ] Generative Language API is enabled
- [ ] API key has no restrictions (for testing)
- [ ] Not exceeded quota limits
- [ ] Internet connection working
- [ ] Running from web server (not file://)
- [ ] Browser console shows no CORS errors
- [ ] `API_KEY_DIAGNOSTIC.html` test passes

---

## 🧪 Testing Tools

### Tool 1: API_KEY_DIAGNOSTIC.html
**Purpose:** Test and diagnose API key issues

**How to Use:**
1. Open `API_KEY_DIAGNOSTIC.html` in browser
2. Click "Check Current Key"
3. Paste new key in Step 2
4. Click "Test This Key"
5. If successful, click "Save & Use This Key"

### Tool 2: Browser Console
**Purpose:** See detailed error messages

**How to Use:**
1. Press F12 to open console
2. Go to "Console" tab
3. Try sending a message
4. Look for red error messages
5. Check "Network" tab for API requests

### Tool 3: Google Cloud Console
**Purpose:** Manage API keys and quotas

**Links:**
- [API Credentials](https://console.cloud.google.com/apis/credentials)
- [API Library](https://console.cloud.google.com/apis/library)
- [API Quotas](https://console.cloud.google.com/apis/api/generativelanguage.googleapis.com/quotas)

---

## 💡 Best Practices

### For Development:
1. Use a dedicated API key for testing
2. Remove all restrictions during development
3. Run from local web server (not file://)
4. Monitor quota usage
5. Check console for errors

### For Production:
1. Add API restrictions (referrer, IP)
2. Enable billing for higher limits
3. Use environment variables for keys
4. Never commit keys to Git
5. Rotate keys regularly

---

## 🆘 Still Not Working?

If you've tried everything above and it still doesn't work:

### 1. Create a Completely New Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Click project dropdown (top left)
3. Click "New Project"
4. Name it "JULE-AI-Test"
5. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
6. Click "Create API key in new project"
7. Select your new project
8. Copy the key
9. Test with `API_KEY_DIAGNOSTIC.html`

### 2. Check Browser Compatibility

**Supported Browsers:**
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**Not Supported:**
- Internet Explorer
- Very old browser versions

### 3. Try Different Network

Sometimes corporate/school networks block API calls.

**Try:**
- Mobile hotspot
- Different WiFi network
- VPN (if allowed)

### 4. Check System Date/Time

Incorrect system time can cause SSL/TLS errors.

**Verify:**
- System date is correct
- System time is correct
- Timezone is correct

---

## 📞 Getting Help

### Google AI Studio Support
- [Google AI Studio Help](https://ai.google.dev/docs)
- [Gemini API Documentation](https://ai.google.dev/tutorials/rest_quickstart)

### Community Support
- [Stack Overflow - google-gemini](https://stackoverflow.com/questions/tagged/google-gemini)
- [Google Cloud Community](https://www.googlecloudcommunity.com/)

### Debug Information to Provide

When asking for help, include:
1. Error message from browser console
2. API key format (first 10 chars only)
3. Browser and version
4. Operating system
5. Whether you're using file:// or http://
6. Results from `API_KEY_DIAGNOSTIC.html`

---

## ✅ Success Indicators

You'll know it's working when:

1. ✅ `API_KEY_DIAGNOSTIC.html` shows "API Key is Working!"
2. ✅ Browser console shows: `✅ Successfully using model: gemini-1.5-flash-latest`
3. ✅ CourtMate responds to your messages
4. ✅ No error messages in chat
5. ✅ Status shows "🟢 Gemini AI Legal Assistant"

---

*Last Updated: March 6, 2026*
*JULE AI (Judiciary and Legal AI)*
