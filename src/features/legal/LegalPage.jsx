import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

// Plain-language starting point describing what this app actually does.
// Have your institution review it before launch (see README → "Before you launch").
const CONTENT = {
  terms: {
    en: {
      title: 'Terms of use',
      intro: 'UniBank is a student-run library of past exam papers. By using it you agree to the following.',
      items: [
        ['Share only what you may share', 'Upload papers only if you are allowed to share them. Do not upload answers or papers for exams that have not yet taken place, or anything that includes other people’s personal information.'],
        ['Review before publishing', 'Every upload is reviewed before it appears. We may reject, edit the details of, or remove any paper, and may suspend accounts that abuse the service.'],
        ['Use papers for study', 'Papers are provided for personal study and revision. Do not resell them or bulk-download them with automated tools.'],
        ['Points', 'Points are a way to say thanks for contributing. They have no cash value, cannot be transferred, and may be adjusted or removed if they were earned through abuse (for example, duplicate or fake uploads).'],
        ['Your account', 'Keep your sign-in secure. We email you a one-time code each time you sign in; never share it with anyone.'],
        ['No guarantees', 'Papers are contributed by students and may contain mistakes. The service is provided as is, without warranty.'],
        ['Takedown', 'If you believe a paper should not be here — for example you hold the rights to it — contact the site administrators and we will review it promptly.'],
      ],
    },
    bn: {
      title: 'ব্যবহারের শর্তাবলি',
      intro: 'UniBank শিক্ষার্থীদের পরিচালিত একটি পুরোনো প্রশ্নপত্রের লাইব্রেরি। এটি ব্যবহার করে আপনি নিচের শর্তগুলোতে সম্মত হচ্ছেন।',
      items: [
        ['শুধু শেয়ার করার অনুমতি আছে এমন কিছু দিন', 'শেয়ার করার অনুমতি থাকলেই কেবল প্রশ্নপত্র আপলোড করুন। যে পরীক্ষা এখনো হয়নি তার প্রশ্ন বা উত্তর, কিংবা অন্যের ব্যক্তিগত তথ্য আছে এমন কিছু আপলোড করবেন না।'],
        ['প্রকাশের আগে পর্যালোচনা', 'প্রতিটি আপলোড প্রকাশের আগে যাচাই করা হয়। আমরা কোনো প্রশ্নপত্র প্রত্যাখ্যান, তথ্য সম্পাদনা বা মুছে ফেলতে পারি এবং অপব্যবহারকারীর অ্যাকাউন্ট স্থগিত করতে পারি।'],
        ['পড়াশোনার জন্য ব্যবহার', 'প্রশ্নপত্র ব্যক্তিগত পড়াশোনা ও রিভিশনের জন্য। এগুলো বিক্রি করবেন না বা স্বয়ংক্রিয় টুল দিয়ে একসাথে ডাউনলোড করবেন না।'],
        ['পয়েন্ট', 'পয়েন্ট হলো অবদানের জন্য ধন্যবাদ জানানোর একটি উপায়। এর কোনো নগদ মূল্য নেই, হস্তান্তর করা যায় না, এবং অপব্যবহার (যেমন ডুপ্লিকেট বা ভুয়া আপলোড) করে অর্জিত হলে তা সমন্বয় বা বাতিল হতে পারে।'],
        ['আপনার অ্যাকাউন্ট', 'লগইন নিরাপদ রাখুন। প্রতিবার লগইনে আমরা একটি এককালীন কোড ইমেইল করি; এটি কারও সাথে শেয়ার করবেন না।'],
        ['কোনো নিশ্চয়তা নেই', 'প্রশ্নপত্র শিক্ষার্থীরা দিয়েছেন, তাই ভুল থাকতে পারে। সেবাটি কোনো ওয়ারেন্টি ছাড়াই “যেমন আছে” অবস্থায় দেওয়া হয়।'],
        ['অপসারণের অনুরোধ', 'কোনো প্রশ্নপত্র এখানে থাকা উচিত নয় বলে মনে করলে (যেমন আপনি এর স্বত্বাধিকারী) সাইট প্রশাসকদের জানান, আমরা দ্রুত দেখব।'],
      ],
    },
  },
  privacy: {
    en: {
      title: 'Privacy policy',
      intro: 'We collect as little as we can. Here is exactly what is stored and why.',
      items: [
        ['Account data', 'Your name and email come from your sign-in (email/password or Google) and are handled by Google Firebase Authentication. Passwords are never visible to us.'],
        ['What is public', 'When your paper is published, your display name appears next to it and on the leaderboard. Your email is never shown publicly; only moderators can see it. Your sign-in photo (Google, Facebook) is shown only to you; a profile picture you upload yourself also appears on the leaderboard.'],
        ['Points and activity', 'We record your points and the reason for each change (welcome bonus, approved upload, opened paper, gift) so you can see your history and we can prevent abuse. Papers you highlight or annotate are saved only on your own device.'],
        ['Uploads', 'Files you upload are stored on our server and served only to signed-in users. You can delete your uploads at any time from “My uploads”.'],
        ['Technical data', 'Our server logs IP addresses and requests briefly to stop abuse and fix errors. We do not use advertising or analytics trackers.'],
        ['On your device', 'We store your theme and language choice in your browser. Signing in keeps a session token in your browser; choose “Keep me signed in” only on devices you own.'],
        ['Your choices', 'To delete your account or data, contact the site administrators.'],
      ],
    },
    bn: {
      title: 'গোপনীয়তা নীতি',
      intro: 'আমরা যতটা সম্ভব কম তথ্য সংগ্রহ করি। কী সংরক্ষণ করা হয় এবং কেন, তা নিচে দেওয়া হলো।',
      items: [
        ['অ্যাকাউন্টের তথ্য', 'আপনার নাম ও ইমেইল সাইন-ইন (ইমেইল/পাসওয়ার্ড বা Google) থেকে আসে এবং Google Firebase Authentication তা পরিচালনা করে। আপনার পাসওয়ার্ড আমরা দেখতে পাই না।'],
        ['যা সবার জন্য দৃশ্যমান', 'আপনার প্রশ্নপত্র প্রকাশিত হলে প্রশ্নপত্রের পাশে ও লিডারবোর্ডে আপনার নাম দেখা যায়। ইমেইল কখনো প্রকাশ্যে দেখানো হয় না; শুধু মডারেটররা দেখতে পারেন। লগইনের ছবি (Google, Facebook) শুধু আপনি দেখেন; নিজে আপলোড করা প্রোফাইল ছবি লিডারবোর্ডেও দেখা যায়।'],
        ['পয়েন্ট ও কার্যক্রম', 'আপনার পয়েন্ট এবং প্রতিটি পরিবর্তনের কারণ (স্বাগত বোনাস, অনুমোদিত আপলোড, প্রশ্ন খোলা, উপহার) আমরা সংরক্ষণ করি, যাতে আপনি ইতিহাস দেখতে পারেন এবং আমরা অপব্যবহার ঠেকাতে পারি। আপনার হাইলাইট বা নোট শুধু আপনার নিজের ডিভাইসে থাকে।'],
        ['আপলোড', 'আপনার ফাইল আমাদের সার্ভারে থাকে এবং শুধু সাইন-ইন করা ব্যবহারকারীদের দেখানো হয়। “আমার আপলোড” থেকে যেকোনো সময় মুছে ফেলতে পারবেন।'],
        ['প্রযুক্তিগত তথ্য', 'অপব্যবহার ঠেকাতে ও ত্রুটি সারাতে সার্ভার অল্প সময়ের জন্য আইপি ঠিকানা ও রিকোয়েস্ট লগ রাখে। আমরা বিজ্ঞাপন বা অ্যানালিটিক্স ট্র্যাকার ব্যবহার করি না।'],
        ['আপনার ডিভাইসে', 'থিম ও ভাষার পছন্দ ব্রাউজারে সংরক্ষিত থাকে। সাইন-ইন করলে ব্রাউজারে একটি সেশন টোকেন থাকে; শুধু নিজের ডিভাইসে “সাইন-ইন থাকুন” বেছে নিন।'],
        ['আপনার সিদ্ধান্ত', 'অ্যাকাউন্ট বা তথ্য মুছতে চাইলে সাইট প্রশাসকদের সাথে যোগাযোগ করুন।'],
      ],
    },
  },
}

export default function LegalPage({ kind }) {
  const { lang, t } = usePrefs()
  const doc = CONTENT[kind][lang]
  useDocumentTitle(doc.title)
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-display text-4xl font-bold">{doc.title}</h1>
      <p className="mt-4 text-lg text-muted">{doc.intro}</p>
      <div className="mt-10 space-y-8">
        {doc.items.map(([h, p]) => (
          <section key={h}>
            <h2 className="font-display text-xl font-semibold">{h}</h2>
            <p className="mt-2 text-muted">{p}</p>
          </section>
        ))}
      </div>
      <p className="mt-12 text-sm text-muted">{t('legal.updated')}</p>
    </article>
  )
}
