# Stripe Payment Setup Guide

## Environment Configuration

### Development Setup
The app is configured to work with local development by default. The `.env` file contains development URLs.

### Production Setup
For production builds (APK/IPA), you need to:

1. **Update Production URLs in `.env`**:
   ```
   # Replace with your actual production domain
   EXPO_PUBLIC_PROD_BASE_URL=https://your-production-domain.com
   
   # Replace with your production API URL
   EXPO_PUBLIC_API_URL=https://your-production-api.com
   ```

2. **Deep Link Configuration**:
   - The app uses the custom scheme `ancientremedies://` for deep links
   - This is configured in `app.json` under `"scheme": "ancientremedies"`
   - Stripe will redirect users back to the app using URLs like:
     - `ancientremedies://product-success?session_id=...`
     - `ancientremedies://product-cancelled`

## How It Works

### Development Environment
- **Web builds**: Uses `http://localhost:8081` or local IP
- **Mobile builds**: Uses `ancientremedies://` deep links

### Production Environment
- **Web builds**: Uses `EXPO_PUBLIC_PROD_BASE_URL`
- **Mobile builds**: Uses `ancientremedies://` deep links

### Payment Flow
1. User clicks "Buy Now" in the app
2. App creates Stripe checkout session with appropriate redirect URLs
3. User completes payment on Stripe's secure checkout page
4. Stripe redirects back to the app using the configured URLs
5. App handles the redirect and shows success/failure page

## Testing Production Builds

### For APK/IPA Testing:
1. Build the app: `expo build:android` or `expo build:ios`
2. Install on a real device
3. Test the payment flow end-to-end
4. Verify that after payment, users are redirected back to the app

### Important Notes:
- Deep links only work on real devices, not simulators/emulators
- Make sure your production backend is accessible from the internet
- Test with both successful and cancelled payments
- Verify that the app handles deep links correctly when opened from external sources

## Troubleshooting

### Common Issues:
1. **App doesn't open after payment**: Check that the scheme in `app.json` matches `EXPO_PUBLIC_APP_SCHEME`
2. **Web redirects don't work**: Verify `EXPO_PUBLIC_PROD_BASE_URL` is correct
3. **Backend errors**: Ensure `EXPO_PUBLIC_API_URL` points to accessible production API

### Debug Deep Links:
- Use `adb shell am start -W -a android.intent.action.VIEW -d "ancientremedies://product-success" com.yourapp` on Android
- Check console logs for deep link handling messages
