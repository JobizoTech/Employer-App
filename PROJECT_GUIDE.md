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
- Android release builds: `npm run build-android-release` (APK) and `npm run build-android-aab` (AAB for the Play Store).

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
| @react-native-async-storage/async-storage | Saving the job draft |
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
      constants.ts  shift rules and facilities
      shifts.ts     shift list, overlaps and costs
      rules.ts      rate and hours limits, reasons that block posting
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
| Bottom bar | Profile, Jobs, Dashboard, Post a Job, Shift Logs. Post a Job, Jobs and Shift Logs are built; Profile opens the side menu |
| Post a Job, steps 1 to 6 | All steps and the success screen. Step 1 lists come from the server; jobs are posted to the server |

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
- Each dropdown depends on the one before: Branch, Department, Profession, Qualification, Specialization, Experience. Changing one clears the ones after it (`LookupSelect`).
- All step 1 lists come from the server. The form keeps ids, and names for later steps.
- A list with one item is selected automatically (not branches).
- Skills are all selected when they load; tap one to remove it. Only 3 show, with a "+N" chip to see the rest.
- A typed skill is **saved on the server** (`createAdditionalSkill`) for that department type and profession, so it appears in later postings. Up to 75 characters: letters, numbers, spaces and `& _ - . / \`; not only numbers. An existing name is selected instead of created again.
- Minimum rate and allowed hours come from the server once step 1 is complete; "Next" waits for them. They are passed to validation as the form's context.

- Each step is a `StepCard`. "Next" checks only that step's fields (`STEP_FIELDS` in the schema file).
- Android back and the iOS swipe go to the previous step.

#### Shift Scheduling rules

| Field | Rule |
| --- | --- |
| No of Professionals | 1 to 20, starts at 1 |
| Rate per hour | At least the server's minimum. From the design: at most 5,000 (Doctor) or 1,500 (Nurse) |
| No. of Hours | The server's range for the profession. Whole or half hours |
| Start Date | Tomorrow by default, today to 90 days ahead |
| End Date and days | Multiple Days only. At least one chosen day must fall in the range |
| Start Time | 9:00 AM by default, half-hour slots, past times hidden for today |

All dates and times are **India time**, whatever the phone's time zone (`src/utils/date.ts`). Shifts that pass midnight end the next day.

The summary shows shifts × hours × rate × professionals, before any platform fee.

#### Shift Management rules

- "Generate Shifts" makes one shift per chosen day.
- Shifts can be added, edited (bottom sheet, including camp duty) and deleted (after a confirmation).
- At least one shift is needed, and shifts cannot overlap.
- If the scheduling answers change after the list was edited by hand, the app asks before replacing it.
- A shift whose start time has passed must be edited or deleted.
- With no shifts, the list shows the design's illustrated empty state (`EmptyState` in `shared/components`).

#### Steps 4 to 6

- **POC:** required, from the organisation's users. The person needs an email and phone, because posting requires both. "Add New POC" **saves the person on the server** (name, email, 10-digit mobile).
- **Facilities:** optional. "Others" needs a short description.
- **Job Description:** 10 to 2,000 characters. The server's standard text is filled in when profession, experience and specialization names match; otherwise it starts empty. "Generate with AI" (`generateJD`) works twice per posting and asks before replacing typed text. Text the app filled in is replaced if the step 1 choices change.
- **Cost:** shifts are grouped into jobs (same date, times, camp duty and rate; head counts add up). The server prices every job in one request and the app only adds them. Money is never calculated in the app (the step 2 summary is an estimate).
- **Post a Job!** checks every step again and the branch status (overdue approvals, credit used up, payment overdue, inactive branch) and whether the total fits the branch's credit limit, then posts the jobs and shows their codes.

#### Posting

`usePostJobs` sends `postMiniJobV1` once for each job, **one after another** (the website sends them together).

- If one fails, it stops. Posted shifts are removed from the list and their codes are shown, so trying again sends only the rest.
- If the server does not reply, the job may still have been created; the app says to check the website first.
- While sending, the buttons, close and back are disabled.
- One Day jobs are sent as `CONSECUTIVE`; Multiple Days as `NON_CONSECUTIVE` with the chosen weekdays.
- **Every post creates a real job.** Test with a test hospital.

#### Draft and discard warning

- The form is saved on the phone (AsyncStorage) on every change, once a branch is chosen (`features/jobs/draft.ts`). Opening Post a Job again restores it, on the same step.
- The header shows "New draft" or "Draft saved".
- Close and Cancel ask: Keep editing, Save draft and exit, or Discard. This is `Dialog` (`shared/components`), the design's popup, so it looks the same on iOS and Android. The iOS swipe is off while there is a draft, so it cannot skip the question.
- The draft is deleted after posting or Discard, and when a different account logs in. Logging in with the phone number instead of the email counts as different.
- The draft is updated around every posting request. If the app closes before the server answers, a warning asks you to check the website first.

#### Previously Posted Jobs

The button on step 1 opens a sheet (`PreviousJobs`) with jobs from `listPostedJobs`, newest first, each with "View" and "Repost". "View" (`PostedJobDetails`) follows the design: rate, duration and camp duty, professional details, shift in-charge and description.

- "Repost" only fills the form; nothing is sent. It asks first if something is already filled in.
- Copied: the step 1 choices, skills, professionals, rate, hours, camp duty, description, contact (matched by email), facilities including accommodation.
- Not copied: dates, start time and shifts. They start at the usual defaults.
- A choice the server no longer offers is cleared, along with the ones after it, and must be picked again. Skills that no longer exist are left out.
- The normal rate, hours and branch checks still apply.

The date and time pickers (`DateField`, `TimeField` in `shared/components`) are written in JavaScript, so they need no native setup. They and `SelectField` share `PickerField`.

`SelectField` (every dropdown) follows the design's sheet: a Search box on long lists, the name with an optional second line under it, a tick on the selected row and a Close button. The branch list shows only the branch name.

### Jobs

`features/jobs/screens/JobsScreen.tsx`, with `JobCard` (Open), `ProfessionalCard` (the other tabs) and `JobFilterSheet`. The design is the prototype's jobs listing.

- `listMiniJobs`, 10 at a time, in a `FlatList` with memoised cards. The next page loads near the bottom; pull down starts again from the first page.
- `offset` is sent as a page number, as the website does. **Not confirmed with the backend.**
- Search (sent to the server after a short pause) and a branch filter (sent as the branch **name**, as the website does).
- The server gives no total, so the count shows "10+" while more pages exist.
- The list refreshes after posting a job, and when reopened after 30 seconds.
- View applications opens Coming Soon for now.
- Cancel and Edit are part of Phase 1 (see below).

#### Accepted, Ongoing, Completed, Cancelled

- One card per **professional** on a job, as in the design, so a job with three professionals shows three cards.
- All four use `listMiniJobApplications`, with `type` `UPCOMING`, `ONGOING`, `FINISHED` or `CANCELLED`. Search, branch filter and paging work as on Open.
- Tab counts are the rows loaded ("10+" when there are more). The screen asks for the first page of all five lists to show them.
- Ongoing shows progress worked out from the job's start and end.
- Buttons as in the design: Cancel and View profile (Accepted, Ongoing), Rate and View job (Completed), Post again (Cancelled).
- **Cancel** removes one professional with `cancelMiniJobApplication`, sending the reason and comment, then shows the Cancelled tab. **Not yet tried on the server.**
- Tapping a card's header, or View job, opens a short summary sheet (`JobSummarySheet`).
- View profile, Rate, Post again, View applications, Save as template and Share open Coming Soon.
- "Others" as a cancel reason needs a comment of at least 8 characters (open jobs too).
- Cancelled cards show the server's `status` as words ("JOB_REVOKED" becomes "Job Revoked"). Completed cards show a green "Completed".
- **Not yet tried with real data.**

#### Filter and sort

- Branch is filtered by the server. **Camp duty and Most applications are done in the app**, because the server cannot. They load up to 10 pages (100 jobs), so beyond that they cover only what is loaded.
- "Shift date" keeps the server's order.
- The button on the sheet counts the cards the choices would show.

#### Cancel

Asks for a reason (a comment too for "Others"). If someone has already accepted, it also asks what to cancel. Both web calls take `job`, `rejectReason`, `comment`, `revoke`. `revokeMiniJobOffers` ("All Offer") cancels the whole job, including accepted offers. `keepMiniJobOffers` ("Pending Position") keeps accepted professionals and cancels only unfilled positions. With nobody accepted, the app uses `revokeMiniJobOffers`.
- `revoke` is sent as "All Offer" (seen in the website's request) or "Pending Position" for `keepMiniJobOffers` (**not yet seen** in a request).

#### Edit

- `updateJobNew`, sending only the changed values. Changeable: professionals, hours, rate, start date and time, camp duty.
- `getJob` supplies the job's choices, so the server's minimum rate, hours range and cost can be loaded. Unchanged values are not re-checked.
- Professionals cannot go below the number already filled. No edits within 40 minutes of the start.
- The cost summary shows the server's total before and after.

### Shift Logs

`features/shiftLogs/`: `ShiftLogsScreen`, `ShiftLogCard`, `ShiftLogDetails` and `DisputeForm`. The API is in `redux/apiSlices/shiftLogApi.ts`. The design is the prototype's final shift log card and dispute sheet.

- Filter capsules: All Status, Pending (`PENDING_APPROVAL`), Disputed (`DISPUTED`) and Approved (`APPROVED`), filtered by the server. It is **not confirmed** that Approved includes `RESOLVED` shifts. Search, branch filters and bulk approve come later.
- `listMiniJobShiftLogs`, 10 at a time, paged like the job lists. Times are shown in India time, and "-" when the professional never checked in or out.
- Statuses: `PENDING_APPROVAL` is "Pending"; `APPROVED` and `RESOLVED` are "Approved"; others are shown in their own words.
- **Approve** and **Dispute** show only on pending shifts. Both call `updateShiftApprovalStatus`, which the backend made a **query**, although it saves data. `jobId` is the shift log's `id`.
- Approve is one tap, as in the design. There is no undo.
- Dispute needs a category. "Others" also needs a comment of 10 to 250 characters (from the design; the website only needs it to be non-empty).
- Tapping a card shows its details, and when it was disputed or approved.
- The bottom bar badge and the header count pending shifts from the first page, so more than 9 shows as "10+".
- **Not yet tried with real data.**

### Side menu and Profile Settings

`features/profile/`: `SideMenu`, `MenuButton` (`menu.tsx`), `Avatar` and `ProfileScreen`. The API is in `redux/apiSlices/profileApi.ts`.

- The menu opens from the header's round button and from **Profile** in the bottom bar. It is drawn over the tabs in `MainTabs`.
- Only **Profile Settings** (also the card at the top) and **Log out** work. The other rows open Coming Soon.
- Log out asks first, then removes the tokens and cached data. There is no server call.
- Name, email and phone are **read only**: the server has no way to change them.
- The photo can be changed (JPG or PNG, under 5 MB, picked with `react-native-image-picker`). It gets an upload link (`getSignedUrl`), sends the file there, then saves it with `updateUser`. **Not yet tried on the server.**

## 6. API integration

We use the same style as the Jobizo app.

- `src/config.ts`: backend URL.
- `src/utils/apiClient.ts`: the GraphQL client.
- `src/redux/apiSlices/`: one `createApi` file per area (`authApi.ts`, `jobApi.ts`).
- `src/redux/store.ts`: register each new slice here (reducer and middleware).

`src/redux/baseQuery.ts` is shared by the slices. APIs that need a logged-in user use `authorizedQuery`, which reads the access token from the Keychain. Log out also clears cached job lists.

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
| useBranchesQuery | listMiniJobBranches |
| useDepartmentsQuery | listMiniJobDepartments |
| useProfessionsQuery | listMiniJobProfessions |
| useQualificationsQuery | listMiniJobQualifications |
| useSpecializationsQuery | listMiniJobSpecializations |
| useExperiencesQuery | listMiniJobExperiences |
| useSkillsQuery | listMiniJobSkills |
| useCreateSkillMutation | createAdditionalSkill |
| useMinRateQuery | getMiniJobRate |
| useProfessionHoursQuery | getProfessionalHour |
| useLazyBranchStatusQuery | listMiniJobByBranchID |
| useOrganizationUsersQuery | listOrganizationUsers |
| useCreatePocMutation | createPOC |
| useStandardDescriptionsQuery | listJobDescription |
| useLazyGenerateDescriptionQuery | generateJD |
| useJobCostQuery | getMiniJobCostV1 |
| usePostedJobsQuery | listPostedJobs |
| usePostJobMutation | postMiniJobV1 |
| useOpenJobsInfiniteQuery | listMiniJobs |
| useApplicationsInfiniteQuery | listMiniJobApplications |
| useJobDetailsQuery | getJob |
| useUpdateJobMutation | updateJobNew |
| useCancelJobMutation | revokeMiniJobOffers, keepMiniJobOffers |
| useCancelApplicationMutation | cancelMiniJobApplication |
| useShiftLogsInfiniteQuery | listMiniJobShiftLogs |
| useReviewShiftMutation | updateShiftApprovalStatus |
| useProfileQuery | userDetails |
| useUpdatePhotoMutation | getSignedUrl, updateUser |

### Backend facts

- Pre-prod: `https://web-preprod.jobizo.com/api/graph-api` (in use now)
- Production: `https://api.jobizo.com/api/graph-api`
- Errors arrive as HTTP 200 with an `errors` list.
- Codes (OTP) are 4 digits.
- Employers log in with `isWeb: true`, as on the website.
- `signupHospital.companyType` needs the company type **id**. The API document says name, which is wrong.
- `salutation` is one of Mr, Mrs, Ms, Dr.
- Logged-in APIs take the token as an argument: `withAuth(token: ...)` to read, `mutationWithAuth(token: ...)` to write.
- An invalid or expired token returns "Bad token!".

## 7. Problems we hit and their fixes

| Problem | Cause and fix |
| --- | --- |
| Red screen mentioning RNSSafeAreaView | The installed app was old. Build again. |
| Employers could not log in | Add `isWeb: true`. |
| "Invalid ID passed to fetch CompanyType" | Send the company type id, not the name. |
| Company types differed from the website | The app pointed to production, the website to pre-prod. |
| Long error dump on screen | Two copies of graphql-request were loaded. The custom `baseQuery` in `authApi.ts` catches the error. |
| "Int cannot represent non 32-bit signed integer value" in Branch | A branch's `creditLimit` is too large for the server's number type, and one bad branch failed the whole list. Credit is now read only when posting, for the selected branch. The backend should fix the field. |
| `\n` shown inside job descriptions | The server sends line breaks written out as text. `cleanText` in `jobApi.ts` converts them. |
| Tests reached the real server | graphql-request has its own fetch. In tests, replace `src/config` with a fake URL. |

## 8. Still to do

- [ ] Use an environment setting for the backend URL, and switch to production before release.
- [ ] Renew expired login tokens.
- [ ] Confirm account-type checks and `isWeb` for mobile with the backend team.
- [ ] Build and test on Android.
- [ ] Try the newest changes (city dropdown, hospital popup) on the simulator.
- [ ] Review the `npm audit` warnings.
- [ ] Build the real Dashboard.
- [ ] Jobs: View applications.
- [ ] Jobs: check the Accepted, Ongoing, Completed and Cancelled tabs with real data.
- [ ] Jobs cards: View profile, Rate, Post again.
- [ ] Jobs: try cancelling a professional on a test job.
- [ ] Try Cancel and Edit on test jobs, and confirm the "Pending Position" value and the date/time format with the backend.
- [ ] Ask the backend developer for counts per job status, and whether `offset` is a page number.
- [ ] Post a test job on pre-prod and compare it with one posted from the website.
- [ ] Ask the backend developer whether the server blocks duplicate jobs.
- [ ] Try Profession to Experience and skills with a real login (Branch and Department match the website).
- [ ] Ask the backend developer whether typed skills need approval or can be deleted.
- [ ] Post a Job: the credit box on the cost step.
- [ ] Try Post a Job steps 2 to 6 on the simulator, especially pickers inside sheets and "Add New POC".
- [ ] Shift Logs: search, branch filters and bulk approve. Try approve and dispute on the server.
- [ ] Dark mode, and the tab bar hiding its labels on scroll (both in the prototype).

## 9. Change log

Newest first.

### 31 December 2026

- Added the side menu, Profile Settings with photo change, and log out with a confirmation.
- Added the Shift Logs status filters.
- Added Shift Logs: the All list, details, approve and dispute. The bottom bar badge is now the real pending count.
- Added the splash screen: a plain blue launch screen, then `src/assets/splash.mp4` (`SplashVideo`, using `react-native-video`) while the login is checked. The video starts and ends on that blue, so keep that if you replace it.
- Added the app icon. iOS: `Images.xcassets/AppIcon.appiconset`. Android: the `mipmap-*` folders, with an adaptive icon (background `#034585`).

### 30 December 2026

- Added the Accepted, Ongoing, Completed and Cancelled job tabs.

### 29 December 2026

- Added Post a Job step 2 (Shift Scheduling) with date and time pickers.
- Added Post a Job step 3 (Shift Management).
- Added Post a Job steps 4 to 6 and the success screen.
- Connected Branch and Department to the API.
- Connected the other step 1 dropdowns and skills.
- Typed skills are now created on the server.
- Minimum rate, allowed hours and branch blocks come from the server.
- Shift dates use India time; camp duty can be changed per shift.
- POC list and Add New POC connected.
- Standard and AI job descriptions come from the server.
- Cost comes from the server, with the credit limit check.
- Previously Posted Jobs with view and repost.
- Jobs are posted to the server.
- Added draft saving and the discard warning.
- Added the Jobs screen with open jobs.
- Added Cancel and Edit for open jobs.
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
