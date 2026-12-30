# Employer App: Project Guide

The employer mobile app, built in bare React Native (no Expo) and modelled on the Jobizo app.

This is a living document. Add to it whenever a feature, decision or fix lands.

Last updated: 29 December 2026

## 1. Run the app

You need Node 22.11 or newer, Xcode and CocoaPods.

```sh
npm install                      # JavaScript packages
cd ios && pod install && cd ..   # iOS native libraries
npm start                        # Metro, keep this terminal open
npm run ios                      # build and open on the simulator (second terminal)
```

- In Xcode, open `ios/EmployerApp.xcworkspace`, not the `.xcodeproj`.
- App ID: `com.ifanflex.employer`
- Changed only JavaScript or TypeScript? Press `r` in the Metro terminal.
- Added a library with native code? Run `pod install` and build again.
- Android has not been built or tested yet.

### Checks before pushing

```sh
npm test            # Jest
npx tsc --noEmit    # types
npm run lint        # ESLint
```

## 2. Git workflow

1. `develop` is the working base and `main` is the released code.
2. Create each feature branch from `develop`, for example `sonika/feat/login-signup`.
3. Open a pull request to merge. Do not commit build output or secrets.

## 3. Libraries

| Library | Used for |
| --- | --- |
| React Navigation (native stack, bottom tabs) | Moving between screens, bottom bar |
| react-hook-form + yup | Forms and validation |
| Redux Toolkit + RTK Query | API calls, loading and error state |
| graphql-request + graphql | Talking to the GraphQL backend |
| react-native-keychain | Storing login tokens securely |
| react-native-svg | Icons |

## 4. Folder structure

```
src/
  app/          App.tsx, the root (providers and navigator)
  assets/       fonts (Inter) and images
  data/         static data (city_list.json)
  features/     one folder per feature
    auth/
      api/          error messages
      components/   pieces used only by auth
      hooks/        sign in, contact verification, countdown
      screens/      one file per screen
      validation/   yup rules
    jobs/           post a job
      components/   one file per form step
      screens/      PostJobScreen (header, progress, footer)
      validation/   yup rules
      constants.ts  sample dropdown lists and shift rules
      shifts.ts     shift list, overlaps and costs
      description.ts  job description templates
  navigation/   screens, bottom tabs, tab bar and parameters
  redux/        store.ts and apiSlices/
  shared/       components and helpers used across features
  theme/        colours, fonts, spacing
  utils/        apiClient.ts, date.ts
  config.ts     backend URL
```

Rules we follow:

- `@/` means `src/`, so `@/theme` is `src/theme`.
- A new feature gets its own folder in `features/`.
- Make a separate component only when it is reused or the screen gets hard to read. No tiny one-use files.
- Use `theme` for colours and spacing, not hard-coded values.
- A screen whose feature is not ready opens the Coming Soon screen.

## 5. What is built

| Screen | What it does |
| --- | --- |
| Welcome | First screen, leads to login or registration |
| Login | Email and password |
| OTP Login | Email or phone with a 4-digit code |
| Set Password | Shown on first login to replace the temporary password |
| Register | Name, email and phone (both verified by code), terms |
| Company | Company name, type, city, role, website, then registers |
| Coming Soon | Placeholder for features not built yet |
| Bottom bar | Profile, Jobs, Dashboard, Post a Job, Shift Logs. Only Post a Job is built; Profile has Log out |
| Post a Job, steps 1 to 6 | All steps and the success screen. UI and validation only, nothing is sent to the server |

### Login flow

- Admin accounts are refused.
- If the server returns `verifyToken` and no `accessToken`, it is a first login: go to Set Password, then back to Login.
- Otherwise the tokens are saved in the Keychain and the Dashboard opens.
- A signed-in user goes straight to the Dashboard when the app reopens.
- "Hospital not enabled!" shows a popup asking the user to email support@jobizo.com. Other errors show under the button.

### Set Password rules

8 to 15 characters, at least one number, upper and lower case letters, one special character (`#?!@$%^&*-`), and both passwords must match.

### City dropdown

- Data: `src/data/city_list.json` (180 cities), sorted A to Z, with "Others" at the end.
- Searchable. Shows "No city found" when nothing matches.
- The city **name** is sent as `employerCity`. The field is required.

### Post a Job

The design is the employer prototype `index.html`. It has 6 steps: Professional Details, Shift Scheduling, Shift Management, POC and On-Site Facilities, Job Description, Cost Details. We build one at a time.

- Opens from the bottom bar as a full screen, so the bar is hidden while filling it.
- All steps share one form in `PostJobScreen`, so values are kept between steps.
- Department unlocks after Branch. Qualification and Specialization unlock after Profession.
- Picking a Specialization adds its usual skills. Typed skills are kept.
- Dropdown lists are sample data in `features/jobs/constants.ts`.
- Each step is a `StepCard`. "Next" checks only that step's fields (`STEP_FIELDS` in the schema file).
- Android back and the iOS swipe go to the previous step.

#### Shift Scheduling rules

| Field | Rule |
| --- | --- |
| No of Professionals | 1 to 20, starts at 1 |
| Rate per hour | Doctor: above 500, up to 5,000. Nurse: above 150, up to 1,500 |
| No. of Hours | Doctor: 4 to 24. Nurse: 6 to 24. Whole or half hours |
| Start Date | Tomorrow by default, today to 90 days ahead |
| End Date and days | Multiple Days only. At least one chosen day must fall in the range |
| Start Time | 9:00 AM by default, half-hour slots, past times hidden for today |

The summary shows shifts × hours × rate × professionals, before any platform fee.

#### Shift Management rules

- "Generate Shifts" makes one shift per chosen day.
- Shifts can be added, edited (bottom sheet) and deleted (after a confirmation).
- At least one shift is needed, and shifts cannot overlap.
- If the scheduling answers change after the list was edited by hand, the app asks before replacing it.
- A shift whose start time has passed must be edited or deleted.

#### Steps 4 to 6

- **POC:** required. "Add New POC" needs name, email and a 10-digit mobile number. The three listed people are sample data.
- **Facilities:** optional. "Others" needs a short description.
- **Job Description:** 10 to 2,000 characters. Filled in automatically when the step opens. "Generate with AI" writes a longer **template** (no AI yet) and asks before replacing typed text.
- **Cost:** professional charges, plus 10% convenience fee, plus 18% tax on the fee. The credit limit box in the design is not built (no data).
- **Post a Job!** checks every step again, then shows the success screen. No API is called.

The date and time pickers (`DateField`, `TimeField` in `shared/components`) are written in JavaScript, so they need no native setup. They and `SelectField` share `PickerField`.

## 6. API integration

We use the same style as the Jobizo app.

- `src/config.ts`: backend URL.
- `src/utils/apiClient.ts`: the GraphQL client.
- `src/redux/apiSlices/`: one `createApi` file per area (today only `authApi.ts`).
- `src/redux/store.ts`: register each new slice here (reducer and middleware).

Values are written inside the query text. **Always wrap typed text in `str()`**, so a quote typed by a user cannot break the query. The one exception is `employerCity` in registration, which is sent as a GraphQL variable.

### Adding a new API

1. Add an endpoint in the matching slice (`builder.query` to read, `builder.mutation` to change).
2. Export its hook at the bottom of the file.
3. Call the hook in the screen.
4. For a new slice file, also add it to `store.ts`.

### Endpoints in use

| Hook | Backend operation |
| --- | --- |
| useCompanyTypesQuery | listCompanyType |
| useSendEmailOtpMutation | verifyEmail |
| useSendPhoneOtpMutation | verifyPhone |
| useVerifyOtpMutation | verify |
| useRegisterEmployerMutation | signupHospital |
| useLoginWithPasswordMutation | loginV1 |
| useSendLoginOtpMutation | loginWithOtp |
| useVerifyLoginOtpMutation | verifyLogin |
| useSetNewPasswordMutation | setNewPassword |

### Backend facts

- Pre-prod: `https://web-preprod.jobizo.com/api/graph-api` (in use now)
- Production: `https://api.jobizo.com/api/graph-api`
- Errors arrive as HTTP 200 with an `errors` list.
- Codes (OTP) are 4 digits.
- Employers log in with `isWeb: true`, as on the website.
- `signupHospital.companyType` needs the company type **id**. The API document says name, which is wrong.
- `salutation` is one of Mr, Mrs, Ms, Dr.

## 7. Problems we hit and their fixes

| Problem | Cause and fix |
| --- | --- |
| Red screen mentioning RNSSafeAreaView | The installed app was old. Build again. |
| Employers could not log in | Add `isWeb: true`. |
| "Invalid ID passed to fetch CompanyType" | Send the company type id, not the name. |
| Company types differed from the website | The app pointed to production, the website to pre-prod. |
| Long error dump on screen | Two copies of graphql-request were loaded. The custom `baseQuery` in `authApi.ts` catches the error. |
| Tests reached the real server | graphql-request has its own fetch. In tests, replace `src/config` with a fake URL. |

## 8. Still to do

- [ ] Use an environment setting for the backend URL, and switch to production before release.
- [ ] Renew expired login tokens.
- [ ] Confirm account-type checks and `isWeb` for mobile with the backend team.
- [ ] Build and test on Android.
- [ ] Try the newest changes (city dropdown, hospital popup) on the simulator.
- [ ] Review the `npm audit` warnings.
- [ ] Build the real Dashboard.
- [ ] Post a Job: connect the create-job API, then remove the "Demo only" line.
- [ ] Post a Job: Previously Posted Jobs, draft saving, credit limit box.
- [ ] Post a Job: warn before closing a half-filled form.
- [ ] Try Post a Job steps 2 to 6 on the simulator, especially pickers inside sheets and "Add New POC".
- [ ] Post a Job: replace the sample lists with API data.
- [ ] Replace the sample "4" badge on Shift Logs with the real count.
- [ ] Dark mode, and the tab bar hiding its labels on scroll (both in the prototype).

## 9. Change log

Newest first.

### 29 December 2026

- Added Post a Job step 2 (Shift Scheduling) with date and time pickers.
- Added Post a Job step 3 (Shift Management).
- Added Post a Job steps 4 to 6 and the success screen.
- Added this guide.
- Added the bottom bar and Post a Job step 1 (Professional Details).
- Sign-up and login connected to the APIs.
- Added the first-login Set Password screen.
- Moved the API code to the Jobizo style.
- Replaced the city list with a searchable dropdown of 180 cities.
- "Hospital not set up" now shows as a popup.

### Earlier

- Set up the React Native project, app name and ID.
- Built the login and registration screens and the Coming Soon component.
