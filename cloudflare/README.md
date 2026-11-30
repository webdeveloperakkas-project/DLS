# Cloudflare Manual Setup — DLS

এই ফোল্ডারটি Cloudflare-এ ম্যানুয়াল সেটআপের জন্য। ChatGPT-এর Cloudflare browser connection বা API access প্রয়োজন নেই। Cloudflare Dashboard-এ অ্যাকাউন্টের মালিক নিজে নিচের ধাপগুলো সম্পন্ন করবেন।

## বর্তমান লক্ষ্য

- GitHub repository: `webdeveloperexpertbd-wq/DLS`
- Production branch: `main`
- Hosting: **Cloudflare Workers**
- Framework: Next.js App Router + OpenNext for Cloudflare
- Worker name: `dls-platform`
- Wrangler config: repository root-এর `wrangler.jsonc`
- Build output: `.open-next/`

## Cloudflare Dashboard-এ সেটআপ

1. Cloudflare Dashboard-এ লগইন করুন।
2. বাম পাশ থেকে **Workers & Pages** খুলুন।
3. **Create application** / **Create** নির্বাচন করুন।
4. **Workers** নির্বাচন করে Git repository থেকে deploy/import করার অপশন বেছে নিন। UI-তে নাম সামান্য আলাদা হতে পারে।
5. GitHub সংযোগ চাইলে নিজের Cloudflare Dashboard-এর GitHub integration ব্যবহার করে `webdeveloperexpertbd-wq/DLS` repository নির্বাচন করুন।
6. Production branch হিসেবে `main` নির্বাচন করুন।
7. Root directory হবে repository root: `/` (অথবা ফাঁকা রাখুন, যদি UI root-কে default ধরে)।
8. Build configuration-এ নিচের মান দিন:

   - **Build command:** `npx opennextjs-cloudflare build`
   - **Deploy command:** `npx opennextjs-cloudflare deploy`
   - **Version / Node compatibility:** Node.js 20 বা তার উপরের সমর্থিত সংস্করণ

9. Build configuration-এ যদি আলাদা deploy command না থাকে, build command-এর পরে deploy command চালানোর উপযুক্ত Workers Builds workflow নির্বাচন করুন। Build output নিজে হাতে `out/` হিসেবে সেট করবেন না; এটি static GitHub Pages export নয়।
10. Deploy শুরু করুন। Build সফল হলে Cloudflare একটি `*.workers.dev` URL দেখাবে।

## GitHub permission

Cloudflare-এর GitHub integration-এ repository access চাইলে শুধু `webdeveloperexpertbd-wq/DLS` repository-তে access দিন, যদি GitHub UI সেই সীমিত নির্বাচন দেয়। Organization-wide বা অপ্রয়োজনীয় permission দেবেন না।

## Environment variables ও secrets

প্রথম deployment-এর জন্য অ্যাপের প্রয়োজনীয় environment variable না থাকলে সেগুলো পরে যোগ করা যাবে। Supabase/Cloudinary যুক্ত করার সময়:

- Public client configuration কেবল তখনই যোগ করবেন যখন সংশ্লিষ্ট feature প্রস্তুত।
- Supabase service-role key, Cloudinary API secret, payment secret বা অন্য privileged credential কখনো GitHub-এ লিখবেন না।
- এগুলো Worker-এর **Settings → Variables and Secrets** (বা সমতুল্য) অংশে server-side secret হিসেবে যোগ করতে হবে।
- Secret value ChatGPT বা GitHub commit-এ পাঠাবেন না।

## Deployment যাচাই

1. Cloudflare deployment status **Success** হয়েছে কি না দেখুন।
2. Cloudflare-প্রদত্ত `workers.dev` URL খুলুন।
3. Home page এবং কয়েকটি public route পরীক্ষা করুন।
4. Error হলে build log-এর error অংশ কপি করে পাঠান। Secret, token, account ID বা private value পাঠাবেন না।
5. পরবর্তী code update GitHub-এর `main` branch-এ গেলে configured automatic build/deploy চালু থাকলে Cloudflare নতুন deployment করবে।

## গুরুত্বপূর্ণ নিরাপত্তা ও বর্তমান সীমাবদ্ধতা

- `/admin` এখনো প্রাথমিক UI scaffold; production CMS নয়।
- Supabase Auth, server-side admin authorization, persistent CRUD এবং RLS policy সম্পূর্ণ না হওয়া পর্যন্ত Admin-এ সংবেদনশীল তথ্য দেবেন না।
- Cloudflare deployment সফল হওয়া মানেই booking, payment, provider verification বা admin security সম্পূর্ণ—এমন নয়।
- পুরোনো GitHub Pages URL এখনই delete/disable করবেন না। Cloudflare live URL যাচাই করার পরই পুরোনো hosting নিয়ে সিদ্ধান্ত নেবেন।

## এই ফোল্ডারে কী থাকবে?

Cloudflare-এ হাতে বসাতে বা Dashboard-এ কনফিগার করতে হবে—এমন নির্দেশনা ও প্রয়োজনীয় snippet এই ফোল্ডারে রাখা হবে। প্রতিটি পরিবর্তনের সময় ফাইলের নাম, কোন Dashboard জায়গায় ব্যবহার করতে হবে এবং কীভাবে যাচাই করতে হবে তা উল্লেখ করা হবে।
