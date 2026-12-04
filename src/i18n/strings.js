// UI strings. Add new keys to BOTH languages — `npm run check:i18n` fails on gaps.
// Placeholders use {name}. Falls back to English, then to the key itself.

const en = {
  'common.cancel': 'Cancel', 'common.close': 'Close', 'common.delete': 'Delete', 'common.edit': 'Edit', 'common.save': 'Save changes',
  'common.retry': 'Try again', 'common.next': 'Next', 'common.prev': 'Previous', 'common.pagination': 'Pagination', 'common.pageOf': 'Page {page} of {pages}',

  'nav.main': 'Main', 'nav.skip': 'Skip to content', 'nav.papers': 'Question papers', 'nav.resources': 'Resources', 'nav.leaderboard': 'Leaderboard',
  'nav.upload': 'Upload a paper', 'nav.signIn': 'Sign in', 'nav.signUp': 'Sign up', 'nav.logout': 'Sign out', 'nav.myUploads': 'My uploads', 'nav.admin': 'Admin dashboard',
  'nav.account': 'Account menu', 'nav.menu': 'Menu', 'nav.student': 'Student', 'nav.switchLang': 'Switch language', 'nav.darkMode': 'Switch to dark mode', 'nav.lightMode': 'Switch to light mode',

  'home.badge': 'Free · Student-built · Always growing', 'home.title1': 'Past papers,', 'home.title2': 'one search away.',
  'home.subtitle': 'Find previous exam questions by course, department and semester — and help the next batch by sharing yours.',
  'home.browseBy': 'Browse by faculty:', 'home.stats': 'Library statistics', 'home.stat.papers': 'Papers', 'home.stat.downloads': 'Downloads', 'home.stat.contributors': 'Contributors',
  'home.how': 'How it works', 'home.step1.title': 'Search', 'home.step1.text': 'Type a course code or title, or filter by department and semester.',
  'home.step2.title': 'Preview & download', 'home.step2.text': 'Sign in with Google in one tap to read or save any paper.',
  'home.step3.title': 'Give back', 'home.step3.text': 'Upload papers you have. Moderators check them, then everyone benefits.',
  'home.latest': 'Recently added', 'home.viewAll': 'View all', 'home.empty': 'No papers yet — be the first to share one.',
  'home.cta.title': 'Got a past paper? Share it.', 'home.cta.text': 'Every paper you upload is checked by a moderator before it appears, and your name goes on the leaderboard.',

  'search.label': 'Search question papers', 'search.placeholder': 'Course code, title or topic…', 'search.button': 'Search',

  'papers.title': 'Question papers', 'papers.subtitle': 'Search and filter the whole library.', 'papers.results': 'Results', 'papers.sort': 'Sort by',
  'papers.count': '{n} papers found', 'papers.empty.title': 'Nothing matches that yet', 'papers.empty.text': 'Try fewer filters or a shorter search. If you have the paper, you can upload it.',
  'sort.newest': 'Newest first', 'sort.popular': 'Most downloaded', 'sort.year': 'Exam year',
  'filters.title': 'Filters', 'filters.clear': 'Clear all', 'filters.active': 'Active filters', 'filters.remove': 'Remove filter', 'filters.show': 'Show {n} papers',
  'filters.faculty': 'Faculty', 'filters.department': 'Department', 'filters.semester': 'Semester', 'filters.examType': 'Exam type', 'filters.year': 'Year', 'filters.all': 'All', 'filters.anyYear': 'Any year',

  'paper.view': 'View', 'paper.download': 'Download', 'paper.downloads': '{n} downloads', 'paper.topics': 'Topics', 'paper.back': 'Back to all papers',
  'paper.notFound': 'This paper doesn’t exist or isn’t available.', 'paper.session': 'Session', 'paper.file': 'File', 'paper.popularity': 'Popularity', 'paper.sharedBy': 'Shared by',
  'paper.signInToDownload': 'Please sign in to download.', 'paper.locked.title': 'Sign in to read this paper', 'paper.locked.text': 'It takes a few seconds with Google. Browsing and searching stay open to everyone.',
  'viewer.title': 'Paper preview', 'viewer.idle': 'Load the preview to read the paper here. It will only download when you ask.', 'viewer.load': 'Load preview', 'viewer.loading': 'Loading the paper…',
  'viewer.noInline': 'Your browser can’t show PDFs inside the page.', 'viewer.open': 'Open PDF',
  'status.pending': 'Pending review', 'status.approved': 'Published', 'status.rejected': 'Rejected',
  'status.pending.note': 'This paper is waiting for a moderator. Only you and moderators can see it.', 'status.rejected.note': 'A moderator did not approve this paper.',

  'auth.tagline': 'Study smarter with the papers your seniors left behind.', 'auth.point1': 'Search thousands of past questions by course.', 'auth.point2': 'Preview or download in seconds.', 'auth.point3': 'Moderated uploads and private by design.',
  'auth.welcomeBack': 'Welcome back', 'auth.loginSubtitle': 'Sign in to preview, download and upload papers.', 'auth.noAccount': 'New here?',
  'auth.createAccount': 'Create your account', 'auth.registerSubtitle': 'Free, and it takes under a minute.', 'auth.haveAccount': 'Already have an account?',
  'auth.google': 'Continue with Google', 'auth.googleSignUp': 'Sign up with Google', 'auth.or': 'or use email', 'auth.email': 'Email', 'auth.password': 'Password', 'auth.name': 'Full name',
  'auth.showPassword': 'Show password', 'auth.hidePassword': 'Hide password', 'auth.remember': 'Keep me signed in', 'auth.forgot': 'Forgot password?', 'auth.sharedDevice': 'On a shared or lab computer? Leave “Keep me signed in” unticked.',
  'auth.inAppBrowser': 'Google sign-in may not work inside this app. If it fails, open this page in Chrome or Safari.',
  'auth.agree': 'I agree to the', 'auth.and': 'and', 'auth.continue': 'Continue', 'auth.checkEmail': 'Check your inbox', 'auth.checkEmailText': 'We sent a verification link to {email}. Verify it to upload papers.', 'auth.checkSpam': 'Can’t see it? Look in your spam folder.',
  'auth.strength.0': 'Too short', 'auth.strength.1': 'Weak', 'auth.strength.2': 'Okay', 'auth.strength.3': 'Good', 'auth.strength.4': 'Strong',
  'auth.resetTitle': 'Reset your password', 'auth.resetSubtitle': 'Enter your email and we’ll send you a reset link.', 'auth.sendReset': 'Send reset link',
  'auth.resetSent': 'If an account exists for that email, a reset link is on its way.', 'auth.backToLogin': 'Back to sign in',
  'verify.banner': 'Please verify {email} to upload papers.', 'verify.resend': 'Resend email', 'verify.check': 'I’ve verified', 'verify.sent': 'Verification email sent.', 'verify.done': 'Email verified — thank you!', 'verify.notYet': 'Not verified yet. Check your inbox.',

  'val.required': 'This field is required.', 'val.name': 'Enter your name (2–60 characters).', 'val.password': 'At least 8 characters, with a letter and a number.', 'val.terms': 'Please accept the terms to continue.',
  'val.select': 'Please choose an option.', 'val.courseName': 'Enter the course title (3–80 characters).', 'val.courseCode': 'Use a code like CSE-312.', 'val.year': 'Enter a valid year.', 'val.tags': 'Add at least one topic.',
  'val.fileRequired': 'Please choose a PDF file.', 'val.fileSize': 'The file is larger than the limit.', 'val.fileType': 'Only valid PDF files are accepted.',
  'err.generic': 'Something went wrong. Please try again.', 'err.badLogin': 'Incorrect email or password.', 'err.badEmail': 'Enter a valid email address.', 'err.disabled': 'This account has been disabled.',
  'err.emailUsed': 'An account with this email already exists. Try signing in.', 'err.weakPassword': 'Choose a stronger password.', 'err.tooMany': 'Too many attempts. Please wait a few minutes.',
  'err.network': 'Network problem. Check your connection.', 'err.popupBlocked': 'Your browser blocked the Google window. Use email instead or open this page in Chrome.', 'err.domain': 'This website isn’t authorised for sign-in yet.',

  'upload.title': 'Upload a question paper', 'upload.subtitle': 'Moderators check every paper before it goes live.', 'upload.step1': 'Choose the PDF', 'upload.step2': 'Paper details', 'upload.step3': 'Topics covered',
  'upload.drop': 'Drop your PDF here or tap to browse', 'upload.dropHint': 'PDF only, up to {mb} MB', 'upload.replace': 'tap to replace', 'upload.removeFile': 'Remove file',
  'upload.courseName': 'Course title', 'upload.courseCode': 'Course code', 'upload.choose': 'Choose…',
  'upload.topics': 'Topics', 'upload.topicsPlaceholder': 'e.g. normalization, then press Enter', 'upload.topicsFull': 'Maximum topics reached', 'upload.topicsHint': 'Up to {n} topics help others find this paper.', 'upload.addTopic': 'Add topic',
  'upload.reviewNote': 'By uploading you confirm you’re allowed to share this paper and accept the', 'upload.submit': 'Submit for review', 'upload.uploading': 'Uploading…',
  'upload.doneTitle': 'Thank you — it’s in the queue', 'upload.doneText': 'A moderator will review it soon. You can follow its status in “My uploads”.', 'upload.another': 'Upload another',
  'upload.verifyTitle': 'Verify your email first', 'upload.verifyText': 'To keep the library spam-free, uploads need a verified email. We sent a link to {email}.',

  'mine.subtitle': 'Everything you’ve shared, and where it stands.', 'mine.empty.title': 'No uploads yet', 'mine.empty.text': 'Share a past paper to help your juniors — it only takes a minute.',
  'mine.edit': 'Edit paper details', 'mine.editNote': 'Editing a published paper sends it back for review.', 'mine.saved': 'Changes saved.', 'mine.reason': 'Reason', 'mine.deleted': 'Paper deleted.',
  'mine.deleteTitle': 'Delete this paper?', 'mine.deleteText': '“{name}” will be permanently removed. This can’t be undone.',

  'admin.subtitle': 'Review submissions and keep the library clean.', 'admin.queue': 'Review queue', 'admin.empty': 'Nothing here — all caught up.', 'admin.review': 'Open', 'admin.approve': 'Approve', 'admin.reject': 'Reject',
  'admin.approved': 'Paper approved.', 'admin.rejected': 'Paper rejected.', 'admin.by': 'By {name}', 'admin.rejectTitle': 'Reject this paper', 'admin.reason': 'Reason (shown to the uploader)', 'admin.reasonHint': 'Be specific and kind, e.g. “Scan is unreadable”.',

  'res.title': 'Books & notes', 'res.subtitle': 'Recommended reading and study notes, organised by course.', 'res.search': 'Search title, author or course…', 'res.type': 'Type', 'res.allTypes': 'All types',
  'res.type.book': 'Book', 'res.type.note': 'Notes', 'res.verified': 'Verified', 'res.open': 'Open', 'res.unavailable': 'Link unavailable',

  'lb.title': 'Top contributors', 'lb.subtitle': 'Students who share papers make everyone’s exam week easier.', 'lb.podium': 'Top three', 'lb.rank': 'Rank', 'lb.student': 'Student', 'lb.uploads': 'Papers', 'lb.downloads': 'Downloads',
  'lb.points': 'Points', 'lb.pts': '{n} pts', 'lb.you': 'You', 'lb.how': 'Points = 10 per published paper + 1 per download of your papers.', 'lb.empty.title': 'No contributors yet', 'lb.empty.text': 'Be the first on the board — upload a paper.',

  'footer.about': 'A free, student-run library of past exam papers. Search, study, share.', 'footer.explore': 'Explore', 'footer.legal': 'Legal', 'footer.terms': 'Terms of use', 'footer.privacy': 'Privacy policy', 'footer.tagline': 'Built by students, for students.',
  'notfound.title': 'Page not found', 'notfound.text': 'The page you’re looking for has moved or never existed.', 'notfound.home': 'Go home',
  'error.title': 'Something broke on our side', 'error.text': 'Reloading usually fixes it. If it keeps happening, please try again later.', 'error.reload': 'Reload page',
  'legal.updated': 'Last updated: please see the site administrators for the latest version.',
}

const bn = {
  'common.cancel': 'বাতিল', 'common.close': 'বন্ধ করুন', 'common.delete': 'মুছুন', 'common.edit': 'সম্পাদনা', 'common.save': 'পরিবর্তন সংরক্ষণ',
  'common.retry': 'আবার চেষ্টা করুন', 'common.next': 'পরবর্তী', 'common.prev': 'আগের', 'common.pagination': 'পৃষ্ঠা নেভিগেশন', 'common.pageOf': 'পৃষ্ঠা {page} / {pages}',

  'nav.main': 'প্রধান মেনু', 'nav.skip': 'মূল অংশে যান', 'nav.papers': 'প্রশ্নপত্র', 'nav.resources': 'রিসোর্স', 'nav.leaderboard': 'লিডারবোর্ড',
  'nav.upload': 'প্রশ্ন আপলোড', 'nav.signIn': 'লগইন', 'nav.signUp': 'সাইন আপ', 'nav.logout': 'লগআউট', 'nav.myUploads': 'আমার আপলোড', 'nav.admin': 'অ্যাডমিন ড্যাশবোর্ড',
  'nav.account': 'অ্যাকাউন্ট মেনু', 'nav.menu': 'মেনু', 'nav.student': 'শিক্ষার্থী', 'nav.switchLang': 'ভাষা পরিবর্তন', 'nav.darkMode': 'ডার্ক মোডে যান', 'nav.lightMode': 'লাইট মোডে যান',

  'home.badge': 'বিনামূল্যে · শিক্ষার্থীদের তৈরি · প্রতিদিন বাড়ছে', 'home.title1': 'পুরোনো প্রশ্ন,', 'home.title2': 'এক সার্চেই হাতের কাছে।',
  'home.subtitle': 'কোর্স, বিভাগ ও সেমিস্টার অনুযায়ী আগের পরীক্ষার প্রশ্ন খুঁজুন — আর আপনারটা শেয়ার করে পরের ব্যাচকে সাহায্য করুন।',
  'home.browseBy': 'অনুষদ অনুযায়ী দেখুন:', 'home.stats': 'লাইব্রেরির পরিসংখ্যান', 'home.stat.papers': 'প্রশ্নপত্র', 'home.stat.downloads': 'ডাউনলোড', 'home.stat.contributors': 'অবদানকারী',
  'home.how': 'কীভাবে কাজ করে', 'home.step1.title': 'খুঁজুন', 'home.step1.text': 'কোর্স কোড বা নাম লিখুন, অথবা বিভাগ ও সেমিস্টার দিয়ে ফিল্টার করুন।',
  'home.step2.title': 'দেখুন ও ডাউনলোড করুন', 'home.step2.text': 'এক ট্যাপে Google দিয়ে সাইন-ইন করে যেকোনো প্রশ্ন পড়ুন বা সংরক্ষণ করুন।',
  'home.step3.title': 'অন্যদের জন্য দিন', 'home.step3.text': 'আপনার কাছে থাকা প্রশ্ন আপলোড করুন। মডারেটর যাচাইয়ের পর সবাই উপকৃত হবে।',
  'home.latest': 'সম্প্রতি যোগ হয়েছে', 'home.viewAll': 'সব দেখুন', 'home.empty': 'এখনো কোনো প্রশ্ন নেই — প্রথম শেয়ারটা আপনিই করুন।',
  'home.cta.title': 'পুরোনো প্রশ্ন আছে? শেয়ার করুন।', 'home.cta.text': 'আপলোড করা প্রতিটি প্রশ্ন প্রকাশের আগে মডারেটর যাচাই করেন, আর আপনার নাম উঠবে লিডারবোর্ডে।',

  'search.label': 'প্রশ্নপত্র খুঁজুন', 'search.placeholder': 'কোর্স কোড, নাম বা টপিক…', 'search.button': 'খুঁজুন',

  'papers.title': 'প্রশ্নপত্র', 'papers.subtitle': 'পুরো লাইব্রেরি খুঁজুন ও ফিল্টার করুন।', 'papers.results': 'ফলাফল', 'papers.sort': 'সাজান',
  'papers.count': '{n}টি প্রশ্নপত্র পাওয়া গেছে', 'papers.empty.title': 'এখনো কিছু মেলেনি', 'papers.empty.text': 'ফিল্টার কমান বা ছোট করে খুঁজুন। প্রশ্নটি আপনার কাছে থাকলে আপলোড করতে পারেন।',
  'sort.newest': 'নতুন আগে', 'sort.popular': 'সবচেয়ে বেশি ডাউনলোড', 'sort.year': 'পরীক্ষার বছর',
  'filters.title': 'ফিল্টার', 'filters.clear': 'সব মুছুন', 'filters.active': 'সক্রিয় ফিল্টার', 'filters.remove': 'ফিল্টার সরান', 'filters.show': '{n}টি প্রশ্নপত্র দেখুন',
  'filters.faculty': 'অনুষদ', 'filters.department': 'বিভাগ', 'filters.semester': 'সেমিস্টার', 'filters.examType': 'পরীক্ষার ধরন', 'filters.year': 'বছর', 'filters.all': 'সব', 'filters.anyYear': 'যেকোনো বছর',

  'paper.view': 'দেখুন', 'paper.download': 'ডাউনলোড', 'paper.downloads': '{n} ডাউনলোড', 'paper.topics': 'টপিক', 'paper.back': 'সব প্রশ্নপত্রে ফিরুন',
  'paper.notFound': 'এই প্রশ্নপত্রটি নেই বা দেখা যাচ্ছে না।', 'paper.session': 'সেশন', 'paper.file': 'ফাইল', 'paper.popularity': 'জনপ্রিয়তা', 'paper.sharedBy': 'শেয়ার করেছেন',
  'paper.signInToDownload': 'ডাউনলোড করতে লগইন করুন।', 'paper.locked.title': 'প্রশ্নটি পড়তে লগইন করুন', 'paper.locked.text': 'Google দিয়ে মাত্র কয়েক সেকেন্ড লাগে। খোঁজা ও ব্রাউজ করা সবার জন্য খোলা।',
  'viewer.title': 'প্রশ্নপত্রের প্রিভিউ', 'viewer.idle': 'এখানে পড়তে প্রিভিউ লোড করুন। আপনি চাইলেই কেবল ফাইলটি ডাউনলোড হবে।', 'viewer.load': 'প্রিভিউ লোড করুন', 'viewer.loading': 'প্রশ্নপত্র লোড হচ্ছে…',
  'viewer.noInline': 'আপনার ব্রাউজার পেজের ভেতরে PDF দেখাতে পারছে না।', 'viewer.open': 'PDF খুলুন',
  'status.pending': 'পর্যালোচনার অপেক্ষায়', 'status.approved': 'প্রকাশিত', 'status.rejected': 'প্রত্যাখ্যাত',
  'status.pending.note': 'এই প্রশ্নপত্র মডারেটরের অপেক্ষায় আছে। শুধু আপনি ও মডারেটররা এটি দেখতে পাচ্ছেন।', 'status.rejected.note': 'মডারেটর এই প্রশ্নপত্র অনুমোদন করেননি।',

  'auth.tagline': 'সিনিয়রদের রেখে যাওয়া প্রশ্ন দিয়ে আরও স্মার্টভাবে পড়ুন।', 'auth.point1': 'কোর্স অনুযায়ী হাজারো পুরোনো প্রশ্ন খুঁজুন।', 'auth.point2': 'কয়েক সেকেন্ডেই প্রিভিউ বা ডাউনলোড।', 'auth.point3': 'যাচাইকৃত আপলোড, গোপনীয়তা নিশ্চিত।',
  'auth.welcomeBack': 'আবার স্বাগতম', 'auth.loginSubtitle': 'প্রশ্ন দেখতে, ডাউনলোড ও আপলোড করতে লগইন করুন।', 'auth.noAccount': 'নতুন?',
  'auth.createAccount': 'অ্যাকাউন্ট খুলুন', 'auth.registerSubtitle': 'বিনামূল্যে, এক মিনিটেরও কম সময় লাগে।', 'auth.haveAccount': 'আগে থেকেই অ্যাকাউন্ট আছে?',
  'auth.google': 'Google দিয়ে চালিয়ে যান', 'auth.googleSignUp': 'Google দিয়ে সাইন আপ', 'auth.or': 'অথবা ইমেইল দিয়ে', 'auth.email': 'ইমেইল', 'auth.password': 'পাসওয়ার্ড', 'auth.name': 'পুরো নাম',
  'auth.showPassword': 'পাসওয়ার্ড দেখান', 'auth.hidePassword': 'পাসওয়ার্ড লুকান', 'auth.remember': 'আমাকে লগইন রাখুন', 'auth.forgot': 'পাসওয়ার্ড ভুলে গেছেন?', 'auth.sharedDevice': 'শেয়ার্ড বা ল্যাব কম্পিউটারে? “আমাকে লগইন রাখুন” টিক দেবেন না।',
  'auth.inAppBrowser': 'এই অ্যাপের ভেতরে Google লগইন কাজ নাও করতে পারে। না হলে পেজটি Chrome বা Safari-তে খুলুন।',
  'auth.agree': 'আমি সম্মত:', 'auth.and': 'ও', 'auth.continue': 'এগিয়ে যান', 'auth.checkEmail': 'আপনার ইনবক্স দেখুন', 'auth.checkEmailText': '{email} ঠিকানায় একটি ভেরিফিকেশন লিংক পাঠানো হয়েছে। প্রশ্ন আপলোড করতে ভেরিফাই করুন।', 'auth.checkSpam': 'দেখতে না পেলে স্প্যাম ফোল্ডার দেখুন।',
  'auth.strength.0': 'খুব ছোট', 'auth.strength.1': 'দুর্বল', 'auth.strength.2': 'মোটামুটি', 'auth.strength.3': 'ভালো', 'auth.strength.4': 'শক্তিশালী',
  'auth.resetTitle': 'পাসওয়ার্ড রিসেট', 'auth.resetSubtitle': 'ইমেইল দিন, আমরা রিসেট লিংক পাঠাব।', 'auth.sendReset': 'রিসেট লিংক পাঠান',
  'auth.resetSent': 'ওই ইমেইলে অ্যাকাউন্ট থাকলে একটি রিসেট লিংক পাঠানো হচ্ছে।', 'auth.backToLogin': 'লগইনে ফিরুন',
  'verify.banner': 'প্রশ্ন আপলোড করতে {email} ভেরিফাই করুন।', 'verify.resend': 'আবার পাঠান', 'verify.check': 'আমি ভেরিফাই করেছি', 'verify.sent': 'ভেরিফিকেশন ইমেইল পাঠানো হয়েছে।', 'verify.done': 'ইমেইল ভেরিফাইড — ধন্যবাদ!', 'verify.notYet': 'এখনো ভেরিফাই হয়নি। ইনবক্স দেখুন।',

  'val.required': 'এই ঘরটি পূরণ করা আবশ্যক।', 'val.name': 'আপনার নাম লিখুন (২–৬০ অক্ষর)।', 'val.password': 'কমপক্ষে ৮ অক্ষর, একটি অক্ষর ও একটি সংখ্যাসহ।', 'val.terms': 'চালিয়ে যেতে শর্তাবলিতে সম্মত হন।',
  'val.select': 'একটি অপশন বেছে নিন।', 'val.courseName': 'কোর্সের নাম লিখুন (৩–৮০ অক্ষর)।', 'val.courseCode': 'CSE-312 এর মতো কোড দিন।', 'val.year': 'সঠিক বছর লিখুন।', 'val.tags': 'কমপক্ষে একটি টপিক যোগ করুন।',
  'val.fileRequired': 'একটি PDF ফাইল বেছে নিন।', 'val.fileSize': 'ফাইলটি সীমার চেয়ে বড়।', 'val.fileType': 'শুধু সঠিক PDF ফাইল গ্রহণযোগ্য।',
  'err.generic': 'কিছু একটা ভুল হয়েছে। আবার চেষ্টা করুন।', 'err.badLogin': 'ইমেইল বা পাসওয়ার্ড ভুল।', 'err.badEmail': 'সঠিক ইমেইল ঠিকানা দিন।', 'err.disabled': 'এই অ্যাকাউন্টটি নিষ্ক্রিয় করা হয়েছে।',
  'err.emailUsed': 'এই ইমেইলে আগেই অ্যাকাউন্ট আছে। লগইন করে দেখুন।', 'err.weakPassword': 'আরও শক্ত পাসওয়ার্ড দিন।', 'err.tooMany': 'অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
  'err.network': 'নেটওয়ার্কে সমস্যা। সংযোগ পরীক্ষা করুন।', 'err.popupBlocked': 'আপনার ব্রাউজার Google উইন্ডো আটকে দিয়েছে। ইমেইল ব্যবহার করুন বা পেজটি Chrome-এ খুলুন।', 'err.domain': 'এই ওয়েবসাইটকে এখনো সাইন-ইনের অনুমতি দেওয়া হয়নি।',

  'upload.title': 'প্রশ্নপত্র আপলোড করুন', 'upload.subtitle': 'প্রকাশের আগে মডারেটররা প্রতিটি প্রশ্ন যাচাই করেন।', 'upload.step1': 'PDF বেছে নিন', 'upload.step2': 'প্রশ্নপত্রের তথ্য', 'upload.step3': 'যেসব টপিক আছে',
  'upload.drop': 'PDF এখানে ছাড়ুন বা ট্যাপ করে বেছে নিন', 'upload.dropHint': 'শুধু PDF, সর্বোচ্চ {mb} MB', 'upload.replace': 'বদলাতে ট্যাপ করুন', 'upload.removeFile': 'ফাইল সরান',
  'upload.courseName': 'কোর্সের নাম', 'upload.courseCode': 'কোর্স কোড', 'upload.choose': 'বেছে নিন…',
  'upload.topics': 'টপিক', 'upload.topicsPlaceholder': 'যেমন normalization, তারপর Enter চাপুন', 'upload.topicsFull': 'সর্বোচ্চ টপিক হয়ে গেছে', 'upload.topicsHint': 'সর্বোচ্চ {n}টি টপিক অন্যদের প্রশ্নটি খুঁজে পেতে সাহায্য করে।', 'upload.addTopic': 'টপিক যোগ করুন',
  'upload.reviewNote': 'আপলোড করে আপনি নিশ্চিত করছেন যে প্রশ্নটি শেয়ার করার অনুমতি আপনার আছে এবং আপনি এতে সম্মত:', 'upload.submit': 'যাচাইয়ের জন্য জমা দিন', 'upload.uploading': 'আপলোড হচ্ছে…',
  'upload.doneTitle': 'ধন্যবাদ — সারিতে জমা হয়েছে', 'upload.doneText': 'শীঘ্রই একজন মডারেটর দেখবেন। “আমার আপলোড” থেকে অবস্থা জানতে পারবেন।', 'upload.another': 'আরেকটি আপলোড করুন',
  'upload.verifyTitle': 'আগে ইমেইল ভেরিফাই করুন', 'upload.verifyText': 'লাইব্রেরি স্প্যামমুক্ত রাখতে আপলোডের জন্য ভেরিফাইড ইমেইল লাগে। {email} ঠিকানায় একটি লিংক পাঠানো হয়েছে।',

  'mine.subtitle': 'আপনার শেয়ার করা সবকিছু এবং তার অবস্থা।', 'mine.empty.title': 'এখনো কোনো আপলোড নেই', 'mine.empty.text': 'জুনিয়রদের সাহায্য করতে একটি পুরোনো প্রশ্ন শেয়ার করুন — এক মিনিটের কাজ।',
  'mine.edit': 'প্রশ্নপত্রের তথ্য সম্পাদনা', 'mine.editNote': 'প্রকাশিত প্রশ্ন সম্পাদনা করলে তা আবার যাচাইয়ে যাবে।', 'mine.saved': 'পরিবর্তন সংরক্ষিত হয়েছে।', 'mine.reason': 'কারণ', 'mine.deleted': 'প্রশ্নপত্র মুছে ফেলা হয়েছে।',
  'mine.deleteTitle': 'প্রশ্নপত্রটি মুছবেন?', 'mine.deleteText': '“{name}” স্থায়ীভাবে মুছে যাবে। এটি ফেরানো যাবে না।',

  'admin.subtitle': 'জমা পড়া প্রশ্ন যাচাই করে লাইব্রেরি পরিচ্ছন্ন রাখুন।', 'admin.queue': 'যাচাইয়ের সারি', 'admin.empty': 'এখানে কিছু নেই — সব হালনাগাদ।', 'admin.review': 'খুলুন', 'admin.approve': 'অনুমোদন', 'admin.reject': 'প্রত্যাখ্যান',
  'admin.approved': 'প্রশ্নপত্র অনুমোদিত হয়েছে।', 'admin.rejected': 'প্রশ্নপত্র প্রত্যাখ্যাত হয়েছে।', 'admin.by': 'আপলোড: {name}', 'admin.rejectTitle': 'প্রশ্নপত্র প্রত্যাখ্যান করুন', 'admin.reason': 'কারণ (আপলোডারকে দেখানো হবে)', 'admin.reasonHint': 'স্পষ্ট ও ভদ্রভাবে লিখুন, যেমন “স্ক্যান পড়া যাচ্ছে না”।',

  'res.title': 'বই ও নোট', 'res.subtitle': 'কোর্স অনুযায়ী সাজানো প্রস্তাবিত বই ও স্টাডি নোট।', 'res.search': 'নাম, লেখক বা কোর্স খুঁজুন…', 'res.type': 'ধরন', 'res.allTypes': 'সব ধরন',
  'res.type.book': 'বই', 'res.type.note': 'নোট', 'res.verified': 'যাচাইকৃত', 'res.open': 'খুলুন', 'res.unavailable': 'লিংক নেই',

  'lb.title': 'সেরা অবদানকারী', 'lb.subtitle': 'যারা প্রশ্ন শেয়ার করেন, তারা সবার পরীক্ষার সপ্তাহ সহজ করেন।', 'lb.podium': 'সেরা তিন', 'lb.rank': 'র‍্যাঙ্ক', 'lb.student': 'শিক্ষার্থী', 'lb.uploads': 'প্রশ্ন', 'lb.downloads': 'ডাউনলোড',
  'lb.points': 'পয়েন্ট', 'lb.pts': '{n} পয়েন্ট', 'lb.you': 'আপনি', 'lb.how': 'পয়েন্ট = প্রকাশিত প্রতিটি প্রশ্নে ১০ + আপনার প্রশ্নের প্রতি ডাউনলোডে ১।', 'lb.empty.title': 'এখনো কোনো অবদানকারী নেই', 'lb.empty.text': 'বোর্ডে প্রথম হোন — একটি প্রশ্ন আপলোড করুন।',

  'footer.about': 'পুরোনো পরীক্ষার প্রশ্নের একটি বিনামূল্যের, শিক্ষার্থী-পরিচালিত লাইব্রেরি। খুঁজুন, পড়ুন, শেয়ার করুন।', 'footer.explore': 'ঘুরে দেখুন', 'footer.legal': 'আইনি', 'footer.terms': 'ব্যবহারের শর্তাবলি', 'footer.privacy': 'গোপনীয়তা নীতি', 'footer.tagline': 'শিক্ষার্থীদের হাতে, শিক্ষার্থীদের জন্য।',
  'notfound.title': 'পেজটি পাওয়া যায়নি', 'notfound.text': 'আপনি যে পেজ খুঁজছেন তা সরে গেছে বা কখনো ছিলই না।', 'notfound.home': 'হোমে যান',
  'error.title': 'আমাদের দিকে একটা সমস্যা হয়েছে', 'error.text': 'রিলোড করলে সাধারণত ঠিক হয়ে যায়। বারবার হলে একটু পরে চেষ্টা করুন।', 'error.reload': 'পেজ রিলোড করুন',
  'legal.updated': 'সর্বশেষ হালনাগাদ: সর্বশেষ সংস্করণের জন্য সাইট প্রশাসকদের সাথে যোগাযোগ করুন।',
}

import { en as enMore, bn as bnMore } from './strings.extra.js'
import { en as enStaff, bn as bnStaff } from './strings.staff.js'

// The extra file wins over the base dictionary where a key appears in both.
export const messages = { en: { ...en, ...enMore, ...enStaff }, bn: { ...bn, ...bnMore, ...bnStaff } }
