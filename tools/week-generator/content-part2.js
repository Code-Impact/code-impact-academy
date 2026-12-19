// Content for Part 2 (weeks 13-20). HTML strings; avoid backticks inside, and escape any
// literal dollar-brace as \${ (GitHub Actions expressions) so JS doesn't interpolate them.
module.exports = [
// ===================== WEEK 13 =====================
{
  num:'13', accent:'blue', phase:'Infrastructure as code',
  title:'Rebuild it with Terraform',
  desc:'Week 13 of the bootcamp (Part 2): bring your AWS backend back after the week 12 teardown — this time written as Terraform code you can apply, destroy and rebuild with one command.',
  time:'≈ 4 hours', ship:'your AWS backend <b>rebuilt from code</b>',
  lead:'In week 12 you switched everything off. Now you bring it back — but instead of clicking and typing commands, you <b>describe your infrastructure as code</b> with <b>Terraform</b>. The payoff: one command builds it, one command destroys it, and git remembers exactly what you built.',
  objectives:[
    'You work from an <b>IAM user</b>, not the root account, with MFA on root.',
    'A written <b>inventory</b> of every cloud resource your app needs.',
    'Terraform state stored safely in a versioned <b>S3 bucket</b>.',
    'Your ECR repository and App Runner service <b>defined in Terraform</b> and running.',
    'You’ve <b>destroyed and rebuilt</b> the backend at least once — from code alone.',
  ],
  intro:{cls:'', icon:'🧱', html:'<b>Welcome to Part 2.</b> Your app works. The next eight weeks are about making it run like a real product — repeatable infrastructure, automated delivery, new features that need new cloud pieces, monitoring and security. Same rule as before: <b>you may let AI write the code, but never ship what you can’t explain.</b>'},
  steps:[
    {id:'account', toc:'Safe AWS access', title:'Set up safe AWS access', est:'≈ 30 min',
     body:`<p>Before any infrastructure, fix how you sign in. The <b>root account</b> (your sign-up email) can do anything — including run up a huge bill — so it should almost never be used.</p>
      <ul>
        <li>Turn on <b>MFA</b> for the root account, and <b>never create root access keys</b>.</li>
        <li>Create an <b>IAM user</b> for yourself (or an IAM Identity Center user) and use that from now on. Admin rights are fine for a personal learning account; you’ll tighten them in week 19.</li>
        <li>Re-check your <b>budget alert</b> from week 11 still exists. If not, set it again before creating anything.</li>
      </ul>
      <pre class="code">aws configure --profile fitness   <span class="c"># your IAM user's keys, NOT root</span>
aws sts get-caller-identity --profile fitness
<span class="c"># "Arn": "arn:aws:iam::123456789012:user/your-name"  ← good, not :root</span></pre>
      <div class="note warn"><span class="i">⚠️</span><p>If <code>get-caller-identity</code> shows <code>:root</code>, stop and fix it. Leaked root keys are the most common way beginners lose control of an AWS account.</p></div>`},
    {id:'inventory', toc:'Write the inventory', title:'Write your infrastructure inventory', est:'≈ 30 min',
     body:`<p>Terraform describes what should exist — so first, write down what should exist. Using your week 11 notes and <code>ARCH.md</code>, fill in <code>docs/INFRA-INVENTORY.md</code> from the Part 2 starter kit:</p>
      <ul>
        <li>Every AWS resource: ECR repository, App Runner service, the role that lets App Runner pull your image.</li>
        <li>Key settings: region, port, health-check path, CPU / memory size.</li>
        <li>Secrets and config the service needs — <b>names only, never values</b>.</li>
      </ul>
      <div class="decision"><div class="dh"><span class="tag">Decide</span> Naming &amp; region</div>
        <p>How will you name resources so you can tell them apart later (for example <code>fitness-backend</code>, <code>fitness-staging</code>)? Which region, and why?</p>
        <p><b>Your call:</b> a naming convention you’ll keep for all of Part 2.</p></div>`},
    {id:'state', toc:'Terraform & remote state', title:'Install Terraform & set up remote state', est:'≈ 40 min',
     body:`<p>Install <a href="https://developer.hashicorp.com/terraform/install" target="_blank" rel="noopener">Terraform</a>. Terraform keeps a <b>state file</b> — its record of what it has built. Don’t keep it on your laptop: store it in a private, versioned S3 bucket, created once by hand (the only thing you’ll click or type into existence this week).</p>
      <pre class="code">terraform -version

<span class="c"># one-off: a private bucket for Terraform state (name must be globally unique)</span>
aws s3 mb s3://fitness-tfstate-YOURNAME --profile fitness
aws s3api put-bucket-versioning --bucket fitness-tfstate-YOURNAME \\
  --versioning-configuration Status=Enabled --profile fitness</pre>
      <p>Copy the <code>infra/</code> folder from the starter kit into your repo, set your bucket name in <code>versions.tf</code>, then:</p>
      <pre class="code">cd infra
terraform init      <span class="c"># downloads the AWS provider, connects to the state bucket</span></pre>
      <div class="note"><span class="i">💡</span><p>Add <code>.terraform/</code> and <code>*.tfstate*</code> to <code>.gitignore</code>. The state can contain sensitive values — it lives in S3, <b>never in git</b>.</p></div>`},
    {id:'write', toc:'Describe the backend', title:'Describe your backend in Terraform', est:'≈ 60 min',
     body:`<p>The starter’s <code>main.tf</code> sketches three resources. Read every line, ask your agent to explain anything unclear, and adjust it to match your inventory:</p>
      <ul>
        <li><code>aws_ecr_repository</code> — where your image lives.</li>
        <li><code>aws_iam_role</code> — lets App Runner pull from ECR.</li>
        <li><code>aws_apprunner_service</code> — runs the container, with port, health check and env vars.</li>
      </ul>
      <p>App Runner needs an image in ECR before it can start, so build in two passes:</p>
      <pre class="code">terraform apply -target=aws_ecr_repository.backend   <span class="c"># 1. just the registry</span>
<span class="c"># 2. push your image (same commands as week 11), then:</span>
terraform plan     <span class="c"># READ this — what will be created?</span>
terraform apply    <span class="c"># 3. everything else</span></pre>
      <div class="note"><span class="i">🔍</span><p><b>Always read the plan.</b> A plan that says "destroy" when you expected "create" is how real outages start. This habit matters more than any syntax.</p></div>`},
    {id:'rebuild', toc:'Destroy & rebuild', title:'Prove it: destroy and rebuild', est:'≈ 30 min',
     body:`<p>Infrastructure as code is only real if you can rebuild from nothing. Do it now, while it’s small:</p>
      <pre class="code">terraform destroy   <span class="c"># everything goes (your state bucket stays)</span>
terraform apply     <span class="c"># everything comes back</span>
curl https://NEW-URL.awsapprunner.com/health</pre>
      <p>The App Runner URL usually changes on rebuild — update your Vercel backend-URL variable and CORS. (Notice that pain: week 19 makes it smaller.)</p>
      <div class="note tip"><span class="i">🚀</span><p><b>Ship:</b> your backend exists because of code in git — not because of something you clicked once and forgot.</p></div>`},
  ],
  done:[
    'You use an IAM user, root has MFA, and no root access keys exist.',
    '<code>docs/INFRA-INVENTORY.md</code> lists every resource and setting (no secret values).',
    'Terraform state lives in a versioned S3 bucket, and no state files are in git.',
    'ECR + App Runner are created by <code>terraform apply</code>, and <code>/health</code> passes.',
    'You destroyed and rebuilt the backend once, from code alone.',
  ],
  demo:[
    'Run <code>aws sts get-caller-identity</code> — show you’re not root.',
    'Walk through <code>main.tf</code> and explain each resource.',
    'Show a <code>terraform plan</code> and read it out loud.',
    'Hit <code>/health</code> on the rebuilt service.',
    'One thing Terraform (or the AI) got wrong, and how you fixed it.',
  ],
  faqs:[
    {q:'App Runner fails to create: image not found', a:'The service was created before the image existed. Apply the ECR repository first with -target, push your image with the week 11 commands, then run a full terraform apply.'},
    {q:'terraform init can’t reach the state bucket', a:'Check the bucket name and region in versions.tf match what you created, and that you are using the right AWS profile (set AWS_PROFILE=fitness or add profile to the provider).'},
    {q:'Should I import my old week 11 resources?', a:'No — you tore them down in week 12. Creating fresh from Terraform is simpler and is exactly the point. If something from week 11 is still running, delete it by hand first so names don’t clash.'},
  ],
  prev:{href:'../index.html#roadmap', label:'Part 2 roadmap'},
  next:{href:'week-14.html', label:'Week 14 · Local stack & migrations'},
},
// ===================== WEEK 14 =====================
{
  num:'14', accent:'blue', phase:'Infrastructure as code',
  title:'Local stack & database migrations',
  desc:'Week 14 of the bootcamp (Part 2): run your whole app locally with one Docker Compose command, and put your Supabase database schema under version control with migrations.',
  time:'≈ 3–4 hours', ship:'<b>one command</b> starts the whole stack; schema changes live in git',
  lead:'Two habits real teams rely on. <b>Docker Compose</b> starts your front end and backend together with one command — no more three terminals. <b>Database migrations</b> turn every schema change into a file in git, so the database can change safely as the new features arrive in weeks 16–17.',
  objectives:[
    '<code>docker compose up</code> starts your front end and backend together.',
    'Config comes from env files, with health checks and a clear start order.',
    'Your current Supabase schema is captured as a <b>migration file</b> in git.',
    'You can add a schema change as a new migration and apply it.',
    'A short "run it locally" section in your README that a stranger could follow.',
  ],
  intro:{cls:'tip', icon:'🧰', html:'<b>Why now?</b> Weeks 16 and 17 add new tables and columns. Without migrations, those changes live only in a dashboard — easy to lose, impossible to review. With them, every change is a file you can read, review and re-run.'},
  steps:[
    {id:'compose', toc:'Write the Compose file', title:'Write the Compose file', est:'≈ 45 min',
     body:`<p>Copy <code>docker-compose.yml</code> from the starter kit into the root of your repo. It describes two services:</p>
      <ul>
        <li><b>api</b> — built from your <code>backend/Dockerfile</code> (the same image you ship to AWS).</li>
        <li><b>web</b> — your React dev server running in a Node container.</li>
      </ul>
      <pre class="code">docker compose up --build
<span class="c"># api → http://localhost:8000/health</span>
<span class="c"># web → http://localhost:5173</span></pre>
      <div class="decision"><div class="dh"><span class="tag">Decide</span> What runs locally vs online</div>
        <p>Supabase stays online (a free <b>dev project</b> is ideal, so you never test against real data). What else, if anything, should run in Compose?</p>
        <p><b>Your call:</b> which services are local, and why.</p></div>`},
    {id:'config', toc:'Config, health & order', title:'Config, health checks & start order', est:'≈ 30 min',
     body:`<p>Compose reads values from <code>.env</code> (never committed). Add a <code>healthcheck</code> to the api and make the web service wait for it with <code>depends_on: condition: service_healthy</code>.</p>
      <pre class="code">docker compose ps        <span class="c"># api should show "healthy"</span>
docker compose logs api  <span class="c"># read the backend's output</span>
docker compose down      <span class="c"># stop everything</span></pre>
      <div class="note"><span class="i">💡</span><p>Inside Compose, services reach each other by <b>service name</b> (<code>http://api:8000</code>), but your <b>browser</b> still uses <code>localhost</code>. Mixing those up is the most common Compose bug.</p></div>`},
    {id:'capture', toc:'Capture your schema', title:'Capture your current schema', est:'≈ 40 min',
     body:`<p>Install the <a href="https://supabase.com/docs/guides/local-development/cli/getting-started" target="_blank" rel="noopener">Supabase CLI</a>, link it to your project, and pull the schema you built in week 6 into a first migration file:</p>
      <pre class="code">supabase init
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db pull          <span class="c"># writes supabase/migrations/&lt;timestamp&gt;_remote_schema.sql</span></pre>
      <p>Open the generated SQL and read it. You should recognise your tables, columns and Row-Level Security policies. Commit the <code>supabase/</code> folder.</p>`},
    {id:'migrate', toc:'Make a change by migration', title:'Make a change the right way', est:'≈ 40 min',
     body:`<p>Practise the workflow with a change you need anyway — the email preference for week 17:</p>
      <pre class="code">supabase migration new add_email_preference
<span class="c"># edit the new file, e.g.:</span>
<span class="c"># alter table profiles add column email_weekly boolean not null default true;</span>
supabase db push          <span class="c"># applies pending migrations to the linked project</span></pre>
      <div class="note warn"><span class="i">⚠️</span><p><b>From today, no more schema edits in the dashboard.</b> If it isn’t in a migration file, it didn’t happen. Apply to your dev project first, then to production.</p></div>`},
    {id:'readme', toc:'Document it', title:'Document "run it locally"', est:'≈ 20 min',
     body:`<p>Add a short <b>Run it locally</b> section to your README: what to install, which env vars to set, and the one command to start. Then test it the honest way — clone your repo into a fresh folder and follow your own instructions.</p>
      <div class="note tip"><span class="i">🚀</span><p><b>Ship:</b> anyone (including future you) can start the whole app with one command, and every database change has a paper trail.</p></div>`},
  ],
  done:[
    '<code>docker compose up --build</code> starts web + api, and the api reports healthy.',
    'No secrets in <code>docker-compose.yml</code> — values come from <code>.env</code>.',
    'Your schema is in <code>supabase/migrations/</code> and committed.',
    'One new migration was created and applied with <code>supabase db push</code>.',
    'The README "Run it locally" steps work from a fresh clone.',
  ],
  demo:[
    'From a stopped state, run one command and open the app.',
    'Show <code>docker compose ps</code> with a healthy api.',
    'Open a migration file and explain what it changes.',
    'Explain service-name vs localhost networking.',
    'One thing that broke, and your fix.',
  ],
  faqs:[
    {q:'The front end can’t reach the api', a:'Your browser runs on your machine, so it must call http://localhost:8000 — not http://api:8000. Service names only work between containers.'},
    {q:'supabase db pull asks for Docker', a:'The CLI uses Docker to compare schemas. Make sure Docker Desktop is running, then try again.'},
    {q:'Do I need a separate dev Supabase project?', a:'Strongly recommended. The free tier allows two projects. Test migrations on dev first, then apply to production — exactly how teams avoid breaking live data.'},
  ],
  prev:{href:'week-13.html', label:'Week 13 · Rebuild it with Terraform'},
  next:{href:'week-15.html', label:'Week 15 · CI ships the container'},
},
// ===================== WEEK 15 =====================
{
  num:'15', accent:'blue', phase:'Infrastructure as code',
  title:'CI ships the container',
  desc:'Week 15 of the bootcamp (Part 2): GitHub Actions tests your backend, builds the Docker image and pushes it to ECR on every merge — using short-lived OIDC credentials instead of stored AWS keys.',
  time:'≈ 4 hours', ship:'merge to main → backend <b>deploys itself</b>',
  lead:'In Part 1 the pipeline only covered the front end, and you pushed the backend image by hand. This week a merge to <code>main</code> <b>tests the backend, builds the image, pushes it to ECR and deploys it</b> — and it does so without any AWS keys stored in GitHub.',
  objectives:[
    'Backend <b>tests run in CI</b> and block merging when they fail.',
    'GitHub Actions signs in to AWS with <b>OIDC</b> — no stored access keys.',
    'The OIDC role is defined in <b>Terraform</b> and can only push to your ECR repo.',
    'Every merge to main pushes an image tagged with the <b>git commit</b>.',
    'App Runner picks up the new image automatically.',
  ],
  intro:{cls:'', icon:'🔁', html:'<b>GitOps, completed.</b> In Part 1, git triggered the front end. Now git drives the whole system: the commit is the trigger, the pipeline does the work, and nobody runs <code>docker push</code> from a laptop again.'},
  steps:[
    {id:'tests', toc:'Real backend tests', title:'Give CI something to check', est:'≈ 50 min',
     body:`<p>A pipeline is only as good as its checks. Before automating deploys, make sure the backend has real tests: your week 7 streak test, plus at least one test per endpoint (status code and shape of the response).</p>
      <pre class="code">pytest            <span class="c"># FastAPI backends</span>
npm test          <span class="c"># Node backends</span></pre>
      <div class="decision"><div class="dh"><span class="tag">Decide</span> What must pass before deploy</div>
        <p>Lint? Unit tests? A container build? Which checks are required to merge, and which only warn?</p>
        <p><b>Your call:</b> the gates your code must pass to reach production.</p></div>`},
    {id:'oidc', toc:'OIDC role in Terraform', title:'Let GitHub sign in to AWS — without keys', est:'≈ 60 min',
     body:`<p>Stored AWS keys in GitHub are a classic leak. Instead, use <b>OIDC</b>: GitHub proves "this run is from <em>my</em> repo on <em>main</em>", and AWS hands it short-lived credentials. Add to your Terraform:</p>
      <ul>
        <li>An <code>aws_iam_openid_connect_provider</code> for <code>token.actions.githubusercontent.com</code>.</li>
        <li>An <code>aws_iam_role</code> whose trust policy only allows <b>your repo</b> (the <code>sub</code> claim, e.g. <code>repo:YOU/fitness-tracker:ref:refs/heads/main</code>).</li>
        <li>A policy allowing ECR push to <b>your repository only</b> — not <code>*</code>.</li>
      </ul>
      <div class="note warn"><span class="i">⚠️</span><p>The trust condition is the security boundary. A role that trusts "any GitHub repo" lets strangers deploy into your account. Ask your agent to explain the policy, then check it yourself.</p></div>`},
    {id:'workflow', toc:'The image workflow', title:'Write the build-and-push workflow', est:'≈ 50 min',
     body:`<p>Start from <code>.github/workflows/backend-image.yml</code> in the starter kit. The core of it:</p>
      <pre class="code">permissions:
  id-token: write      <span class="c"># required for OIDC</span>
  contents: read
steps:
  - uses: actions/checkout@v4
  - uses: aws-actions/configure-aws-credentials@v4
    with:
      role-to-assume: \${{ vars.AWS_ROLE_ARN }}
      aws-region: \${{ vars.AWS_REGION }}
  - uses: aws-actions/amazon-ecr-login@v2
  - run: docker build -t $IMAGE:\${{ github.sha }} -t $IMAGE:latest ./backend
  - run: docker push --all-tags $IMAGE</pre>
      <p>The role ARN and region are <b>repository variables</b>, not secrets — they aren’t sensitive. That’s the point of OIDC.</p>`},
    {id:'deploy', toc:'Automatic deploy', title:'Close the loop: automatic deploy', est:'≈ 30 min',
     body:`<p>Set <code>auto_deployments_enabled = true</code> on your App Runner service in Terraform. App Runner then redeploys whenever a new <code>:latest</code> image lands in ECR. The commit-SHA tag gives you a record of exactly which code is running, and an easy rollback target.</p>
      <pre class="code">git commit -m "Change streak message"
git push            <span class="c"># via a PR → merge to main</span>
<span class="c"># Actions: test → build → push → App Runner deploys</span></pre>`},
    {id:'verify', toc:'Break it on purpose', title:'Prove the gate works', est:'≈ 20 min',
     body:`<p>Open a PR with a deliberately failing test. Confirm the pipeline goes red and the image is <b>not</b> pushed. Fix it, merge, and watch the new version arrive on the live URL.</p>
      <div class="note tip"><span class="i">🚀</span><p><b>Ship:</b> a merge is a deploy. No laptop, no stored keys, and broken code can’t reach production.</p></div>`},
  ],
  done:[
    'Backend tests run on every PR, and a failing test blocks the merge.',
    'No AWS access keys are stored in GitHub — the workflow uses OIDC.',
    'The OIDC role is in Terraform and limited to your repo and your ECR repository.',
    'Merging to main pushes <code>:latest</code> and <code>:&lt;commit-sha&gt;</code> images.',
    'App Runner deploys the new image without manual steps.',
  ],
  demo:[
    'Show a red pipeline from a failing test, and that nothing was deployed.',
    'Merge a small visible change and watch it go live.',
    'Open the IAM role’s trust policy and explain who can use it.',
    'Show where the commit SHA appears in ECR.',
    'One CI gotcha and how you solved it.',
  ],
  faqs:[
    {q:'"Not authorized to perform sts:AssumeRoleWithWebIdentity"', a:'The trust policy’s sub condition doesn’t match the run. Check the repo name, owner and branch exactly; a run from a pull request has a different sub than one from main.'},
    {q:'Do I still need the old ci.yml?', a:'Keep it for front-end checks. You can have several workflow files; each runs on its own triggers. Or merge them into one — your call, but explain it.'},
    {q:'How do I roll back a bad deploy?', a:'Re-tag a known-good commit-SHA image as latest and push it, or revert the commit and let the pipeline redeploy. Practise one before you need it.'},
  ],
  prev:{href:'week-14.html', label:'Week 14 · Local stack & migrations'},
  next:{href:'week-16.html', label:'Week 16 · Import workouts (S3)'},
},
// ===================== WEEK 16 =====================
{
  num:'16', accent:'purple', phase:'Cloud features',
  title:'Import workouts from CSV (S3)',
  desc:'Week 16 of the bootcamp (Part 2): users upload a CSV of past workouts straight to a private S3 bucket using a short-lived upload link; the backend checks every row and imports the good ones.',
  time:'≈ 4–5 hours', ship:'<b>CSV import</b> working on the live app',
  lead:'Your first Part 2 feature. Many people already track workouts in a spreadsheet — retyping hundreds of rows would make them give up. This week users upload a CSV, and your app imports it. Along the way you learn <b>S3</b>, the most-used storage service in AWS, and the standard pattern for safe file uploads.',
  objectives:[
    'The feature is <b>specified first</b>: file format, limits, bad rows, duplicates.',
    'A <b>private S3 bucket</b> with CORS and a 7-day clean-up rule, all in Terraform.',
    'The browser uploads <b>directly to S3</b> with a short-lived presigned URL.',
    'The backend checks every row and saves good rows to the <b>signed-in user</b> only.',
    'Users see a clear result: how many imported, which rows were skipped and why.',
  ],
  intro:{cls:'', icon:'📥', html:'<b>The flow, in plain words:</b> the browser asks the backend for a one-time upload link → uploads the file straight to S3 → tells the backend "done" → the backend reads the file, checks each row and saves the good ones to Supabase → the user sees "48 imported, 2 skipped".'},
  steps:[
    {id:'spec', toc:'Spec the feature', title:'Spec the feature first', est:'≈ 40 min',
     body:`<p>Copy <code>docs/SPEC-feature.md</code> from the starter kit and fill it in for CSV import. The sample file in <code>samples/workouts-sample.csv</code> contains some deliberately bad rows to test against.</p>
      <pre class="code">date,type,duration_min,notes
2026-11-02,run,30,easy 5k
2026-11-04,gym,45,legs
2026-11-05,swim,abc,          <span class="c">← bad: duration isn't a number</span></pre>
      <div class="decision"><div class="dh"><span class="tag">Decide</span> The rules of the import</div>
        <p>Which date format (2026-11-02 only, or also 02/11/2026)? Maximum size and rows? What counts as a duplicate, and is it skipped or overwritten? Is a file with some bad rows partly imported, or rejected whole?</p>
        <p><b>Your call:</b> write each rule in the spec <em>before</em> asking the agent to build.</p></div>`},
    {id:'bucket', toc:'The bucket in Terraform', title:'Create the bucket — in Terraform', est:'≈ 45 min',
     body:`<p>Add these to your Terraform and run <code>plan</code> → <code>apply</code>:</p>
      <ul>
        <li><code>aws_s3_bucket</code> — the uploads bucket.</li>
        <li><code>aws_s3_bucket_public_access_block</code> — all four settings <b>true</b>. Nothing in it is public.</li>
        <li><code>aws_s3_bucket_cors_configuration</code> — allow <code>PUT</code> from your Vercel URL (and localhost for dev) only.</li>
        <li><code>aws_s3_bucket_lifecycle_configuration</code> — delete files under <code>uploads/</code> after 7 days.</li>
        <li>An <b>instance role</b> for App Runner allowing <code>s3:PutObject</code> / <code>s3:GetObject</code> on <b>this bucket only</b>.</li>
      </ul>
      <div class="note"><span class="i">💡</span><p>The backend needs AWS permissions now. Give them through the App Runner <b>instance role</b> — never by putting access keys in environment variables.</p></div>`},
    {id:'presign', toc:'Upload link + upload', title:'Upload link and direct upload', est:'≈ 60 min',
     body:`<p>Add a backend endpoint that returns a <b>presigned URL</b>: a link that allows one <code>PUT</code> of one file, to one path, for a few minutes. Store files under the user’s own prefix, e.g. <code>uploads/&lt;user_id&gt;/&lt;random-id&gt;.csv</code>.</p>
      <pre class="code"><span class="c"># Python (boto3) example</span>
url = s3.generate_presigned_url(
    "put_object",
    Params={"Bucket": BUCKET, "Key": key, "ContentType": "text/csv"},
    ExpiresIn=300,   <span class="c"># 5 minutes</span>
)</pre>
      <p>In the front end: an <b>Import</b> button → ask for the link → <code>fetch(url, { method: "PUT", body: file })</code>.</p>
      <div class="note"><span class="i">🔑</span><p>Why not send the file through the backend? Direct-to-S3 keeps the backend fast, handles large files, and the browser never holds AWS credentials.</p></div>`},
    {id:'import', toc:'Check rows & import', title:'Check every row, then import', est:'≈ 60 min',
     body:`<p>A second endpoint — "import this file" — reads the file from S3, checks each row against your spec, and saves the good ones. Keep the checking logic in one small function and <b>unit-test it</b> with the bad rows from the sample file.</p>
      <ul>
        <li>Every saved row uses the <b>signed-in user’s id</b> — never an id from the file.</li>
        <li>Only accept keys under that user’s own <code>uploads/&lt;user_id&gt;/</code> prefix.</li>
        <li>Return a summary: imported count, skipped rows with row number and reason.</li>
      </ul>
      <div class="note warn"><span class="i">⚠️</span><p>Treat uploaded files as <b>untrusted input</b>. Check types, lengths and allowed values. The file decides nothing about who owns the data.</p></div>`},
    {id:'ship', toc:'Ship & verify', title:'Ship it and verify', est:'≈ 30 min',
     body:`<p>Merge — your week 15 pipeline deploys it. Then try it on the live app with the sample file and check the result screen. Finally, confirm privacy: open an uploaded file’s plain S3 URL in a browser. It must say <b>Access Denied</b>.</p>
      <div class="note tip"><span class="i">🚀</span><p><b>Ship:</b> users can bring their history with them — and you used S3 the way production apps do.</p></div>`},
  ],
  done:[
    'SPEC-feature.md for CSV import is committed, with every rule decided.',
    'The bucket, its access block, CORS, lifecycle rule and the instance role are in Terraform.',
    'Uploads go browser → S3 with a presigned URL; the bucket is not public.',
    'Row-checking has unit tests (including bad rows) that pass in CI.',
    'The live app imports the sample file and reports skipped rows with reasons.',
  ],
  demo:[
    'Import the sample CSV on the live app and show the summary.',
    'Show an uploaded file’s direct URL returning Access Denied.',
    'Walk through the presigned-URL code and explain what it allows.',
    'Explain why the user id never comes from the file.',
    'One rule you changed in the spec while building, and why.',
  ],
  faqs:[
    {q:'Upload fails with a CORS error', a:'The bucket’s CORS rule must list your exact Vercel origin (including https://) and allow PUT with the Content-Type header. Localhost needs its own entry for dev.'},
    {q:'Backend gets Access Denied from S3', a:'The App Runner service needs instance_configuration with your instance role, and that role’s policy must name the bucket ARN with /* for objects.'},
    {q:'Presigned upload returns 403 SignatureDoesNotMatch', a:'The Content-Type the browser sends must match the one used to sign the URL. Send exactly text/csv, or leave it out on both sides.'},
  ],
  prev:{href:'week-15.html', label:'Week 15 · CI ships the container'},
  next:{href:'week-17.html', label:'Week 17 · Weekly progress email'},
},
// ===================== WEEK 17 =====================
{
  num:'17', accent:'purple', phase:'Cloud features',
  title:'Weekly progress email',
  desc:'Week 17 of the bootcamp (Part 2): every Monday a scheduled Lambda function builds each user’s weekly summary and sends it by email with Amazon SES — the first part of your app that runs on its own.',
  time:'≈ 4–5 hours', ship:'a <b>weekly email</b> that sends itself',
  lead:'Every part of your app so far runs when a user clicks. This feature runs <b>on its own</b>: every Monday morning, each user gets an email with last week’s workouts, minutes, streak and goal progress. You’ll meet <b>serverless</b> computing — code that runs only when triggered — plus scheduling and email in AWS.',
  objectives:[
    'The email is <b>specified first</b>: content, timing, opt-out, users with no workouts.',
    'A <b>Lambda function</b> builds and sends each summary.',
    '<b>EventBridge Scheduler</b> triggers it weekly; <b>SES</b> sends the mail.',
    'The Supabase service key lives only in <b>Secrets Manager</b>.',
    'Users can turn the email off, and nobody ever gets the same week twice.',
  ],
  intro:{cls:'', icon:'📬', html:'<b>The flow:</b> Monday 08:00 → <b>EventBridge Scheduler</b> (an alarm clock) triggers a <b>Lambda</b> function → it reads opted-in users and last week’s workouts from Supabase → calculates totals, streak and goal % → sends each email with <b>SES</b> → records it in an <code>email_log</code> table.'},
  steps:[
    {id:'spec', toc:'Spec the email', title:'Spec the email first', est:'≈ 40 min',
     body:`<p>Fill in a new <code>SPEC-feature.md</code> for the weekly email. Sketch the actual email text — it makes the content decisions concrete.</p>
      <pre class="code">Your week in training 💪
4 workouts · 165 minutes · Current streak: 6 days
You hit 80% of your weekly goal. One more session next week!</pre>
      <div class="decision"><div class="dh"><span class="tag">Decide</span> Who gets what, and when</div>
        <p>Which day, time and timezone? What do users with zero workouts get — nothing, or an encouraging nudge? Is the email on or off by default?</p>
        <p><b>Your call:</b> the rules, written down before any code.</p></div>`},
    {id:'data', toc:'Preference & log tables', title:'Preference and log — by migration', est:'≈ 30 min',
     body:`<p>You added <code>email_weekly</code> in week 14. Now add an <code>email_log</code> table with a new migration — user, week, sent time — with a <b>unique constraint on (user, week)</b>. That constraint is what makes double-sending impossible, even if the job runs twice.</p>
      <pre class="code">supabase migration new add_email_log
supabase db push</pre>
      <p>Add the on/off toggle to your settings screen.</p>`},
    {id:'lambda', toc:'The Lambda function', title:'Write the Lambda function', est:'≈ 70 min',
     body:`<p>A small function in the same language as your backend. It should:</p>
      <ol>
        <li>Read the Supabase <b>service key</b> from Secrets Manager.</li>
        <li>Fetch users with the email on, and their workouts from last week.</li>
        <li>Calculate totals, streak and goal % — <b>unit-test this part</b>.</li>
        <li>Skip anyone already in <code>email_log</code> for this week; send the rest with SES; record each send.</li>
      </ol>
      <div class="note warn"><span class="i">⚠️</span><p><b>The service key bypasses Row-Level Security</b> — it can read every user’s data. It lives in Secrets Manager only: never in code, git, Terraform variables or the front end.</p></div>`},
    {id:'infra', toc:'Schedule, SES & roles', title:'Schedule, email and permissions — in Terraform', est:'≈ 60 min',
     body:`<ul>
        <li><code>aws_lambda_function</code> — package with the <code>archive_file</code> data source; set timeout to ~30 s (the default is 3).</li>
        <li><code>aws_scheduler_schedule</code> — e.g. <code>cron(0 8 ? * MON *)</code> with <code>schedule_expression_timezone</code> set to <b>your</b> timezone.</li>
        <li><code>aws_sesv2_email_identity</code> — verify your own email address.</li>
        <li><code>aws_secretsmanager_secret</code> — create the secret in Terraform, but set its <b>value by hand</b> so it never appears in code.</li>
        <li>Two roles: Lambda (read that one secret, send email, write logs) and Scheduler (invoke that one function).</li>
      </ul>
      <div class="note"><span class="i">📮</span><p>SES starts in <b>sandbox mode</b>: it only sends to verified addresses. That’s fine here — you send to yourself. AWS does this to stop new accounts being used for spam.</p></div>`},
    {id:'test', toc:'Test it safely', title:'Test it without waiting a week', est:'≈ 30 min',
     body:`<p>First, run the function by hand. Then temporarily set the schedule to <code>rate(5 minutes)</code>, watch two runs (the second should send nothing — your log works), and set it back to weekly.</p>
      <pre class="code">aws lambda invoke --function-name fitness-weekly-email out.json
aws logs tail /aws/lambda/fitness-weekly-email --follow</pre>
      <div class="note tip"><span class="i">🚀</span><p><b>Ship:</b> part of your product now works while you sleep — scheduled, serverless, and safe to run twice.</p></div>`},
  ],
  done:[
    'SPEC-feature.md for the weekly email is committed.',
    'The toggle works, and <code>email_log</code> has a unique (user, week) constraint — by migration.',
    'Lambda, schedule, SES identity, secret and both roles are in Terraform (secret value set by hand).',
    'The summary calculation has unit tests that pass in CI.',
    'A manual run sends a correct email; a second run sends nothing; opted-out users get nothing.',
  ],
  demo:[
    'Invoke the function live and show the email arriving.',
    'Invoke it again and show that nothing is re-sent.',
    'Show where the service key lives, and explain why it matters.',
    'Read the schedule expression and timezone out loud.',
    'One thing the AI got wrong in the Lambda, and how you caught it.',
  ],
  faqs:[
    {q:'The email never arrives', a:'Check the address is verified in SES (in sandbox mode both sender and recipient must be), look in spam, and read the Lambda’s CloudWatch logs for an SES error.'},
    {q:'It runs at the wrong hour', a:'Schedules default to UTC. Set schedule_expression_timezone on the schedule to your own timezone, for example Europe/London or Asia/Singapore.'},
    {q:'Task timed out after 3.00 seconds', a:'Lambda’s default timeout is 3 seconds — too short for network calls and email. Set timeout = 30 in Terraform.'},
  ],
  prev:{href:'week-16.html', label:'Week 16 · Import workouts (S3)'},
  next:{href:'week-18.html', label:'Week 18 · Watch it run'},
},
// ===================== WEEK 18 =====================
{
  num:'18', accent:'green', phase:'Operate & secure',
  title:'Watch it run: monitoring & incidents',
  desc:'Week 18 of the bootcamp (Part 2): structured logs, CloudWatch alarms that email you, a cost budget in Terraform, a runbook — and an incident drill where you find and fix a real fault.',
  time:'≈ 3–4 hours', ship:'<b>alarms</b> that email you, and a fixed incident',
  lead:'In Part 1, the app went live and nobody watched it. Real products are <b>operated</b>: you find out something is broken before users tell you, you know where to look, and you fix it calmly. This week you add the signals — and then a mentor breaks something for you to fix.',
  objectives:[
    'Backend logs are <b>structured</b> (JSON) and readable in CloudWatch.',
    '<b>Alarms</b> for backend errors and Lambda failures email you.',
    'A <b>cost budget</b> defined in Terraform, not just clicked.',
    'A <code>RUNBOOK.md</code>: where to look and what to try for common failures.',
    'You resolve an <b>incident drill</b> and write a short postmortem.',
  ],
  intro:{cls:'', icon:'📟', html:'<b>Three questions every operator can answer:</b> Is it up? Is it healthy? What does it cost? By Friday you can answer all three in under a minute — and you’ll have proved it under pressure.'},
  steps:[
    {id:'logs', toc:'Structured logs', title:'Make logs useful', est:'≈ 40 min',
     body:`<p>App Runner and Lambda already send output to <b>CloudWatch Logs</b>. Make it searchable: log one JSON line per request with time, path, status, duration and user id (never tokens or personal data).</p>
      <pre class="code">{"level":"info","path":"/streak","status":200,"ms":42,"user":"8f3c…"}</pre>
      <p>Then try <b>CloudWatch Logs Insights</b>: find every 5xx in the last hour, and the slowest endpoint.</p>`},
    {id:'alarms', toc:'Alarms that email you', title:'Alarms that email you', est:'≈ 50 min',
     body:`<p>In Terraform:</p>
      <ul>
        <li><code>aws_sns_topic</code> + an email subscription (confirm the email AWS sends you).</li>
        <li><code>aws_cloudwatch_metric_alarm</code> on App Runner <b>5xx responses</b>.</li>
        <li>An alarm on the Lambda <b>Errors</b> metric for the weekly email.</li>
      </ul>
      <div class="decision"><div class="dh"><span class="tag">Decide</span> What deserves a wake-up</div>
        <p>How many errors in how many minutes should alert you? Too sensitive and you’ll ignore it; too relaxed and you’ll miss real outages.</p>
        <p><b>Your call:</b> each threshold, with one sentence explaining it.</p></div>`},
    {id:'budget', toc:'Budget in code', title:'Put the budget in code', est:'≈ 20 min',
     body:`<p>Recreate your budget alert as <code>aws_budgets_budget</code> in Terraform with an email notification at, say, 80% of your limit. Now cost control is versioned and reviewable like everything else.</p>`},
    {id:'runbook', toc:'Write the runbook', title:'Write the runbook', est:'≈ 40 min',
     body:`<p>Fill in <code>docs/RUNBOOK.md</code> from the starter kit. For each likely failure — backend down, health check failing, emails not sending, import failing, surprise cost — write: <b>how you’d notice</b>, <b>where to look</b>, and <b>what to try first</b>.</p>
      <div class="note"><span class="i">💡</span><p>Write it for a tired version of yourself at 2am. Exact commands and links beat paragraphs.</p></div>`},
    {id:'drill', toc:'Incident drill', title:'The incident drill', est:'≈ 60 min',
     body:`<p>Your mentor quietly breaks something in your deployment — a wrong env var, a revoked permission, a bad config value. Your job: notice it (did an alarm fire?), find the cause using your logs and runbook, fix it <b>through code and the pipeline</b>, and confirm recovery.</p>
      <p>Then write a short <b>postmortem</b> in <code>docs/postmortems/</code>: what happened, how you found it, how long it took, and one change so it can’t happen the same way again. Blame the system, not the person.</p>
      <div class="note tip"><span class="i">🚀</span><p><b>Ship:</b> you don’t just run software — you operate it.</p></div>`},
  ],
  done:[
    'Backend logs are JSON lines, searchable in CloudWatch Logs Insights.',
    'Alarms for backend 5xx and Lambda errors exist in Terraform and reach your inbox.',
    'The budget is defined in Terraform with an email notification.',
    '<code>docs/RUNBOOK.md</code> covers at least five failure types with exact steps.',
    'The incident drill is resolved and a postmortem is committed.',
  ],
  demo:[
    'Show a Logs Insights query finding errors.',
    'Trigger an alarm on purpose and show the email.',
    'Walk through the incident: signal → cause → fix → recovery.',
    'Read the one change your postmortem recommends.',
    'Explain one alarm threshold you chose.',
  ],
  faqs:[
    {q:'My alarm never fires', a:'Check the metric name, namespace and dimensions match exactly (App Runner metrics need the service name and id), and that the SNS email subscription was confirmed.'},
    {q:'What if no alarm caught the drill fault?', a:'That is a valuable finding, not a failure. Your postmortem should add the missing signal — then prove it would catch the fault next time.'},
    {q:'Is CloudWatch expensive?', a:'At this scale it is close to free. Keep log retention short (for example 14 days, set in Terraform) so old logs don’t pile up.'},
  ],
  prev:{href:'week-17.html', label:'Week 17 · Weekly progress email'},
  next:{href:'week-19.html', label:'Week 19 · Secure it & add staging'},
},
// ===================== WEEK 19 =====================
{
  num:'19', accent:'green', phase:'Operate & secure',
  title:'Secure it & add staging',
  desc:'Week 19 of the bootcamp (Part 2): least-privilege IAM, secrets in Secrets Manager, rate limiting and dependency checks — plus a staging environment built from the same Terraform code.',
  time:'≈ 4 hours', ship:'a <b>hardened</b> app with a <b>staging</b> environment',
  lead:'Part 1 allowed some shortcuts to keep you moving. This week you pay them back: every role gets only the permissions it needs, secrets move out of plain environment variables, and the backend defends itself. Then you use the same Terraform code to build a second, identical environment — <b>staging</b> — where changes are tested before production.',
  objectives:[
    'Every IAM role and user follows <b>least privilege</b> — no unexplained <code>*</code>.',
    'Backend secrets come from <b>Secrets Manager</b>, not plain env vars.',
    'The backend has <b>rate limiting</b>, and dependency checks run in CI.',
    'A <b>staging</b> environment built from the same Terraform, with its own Supabase project.',
    'Changes go to staging first, then production.',
  ],
  intro:{cls:'warn', icon:'🛡️', html:'<b>Security is a habit, not a feature.</b> Most real-world breaches come from boring things: over-powered keys, leaked secrets, outdated packages, no limits. This week you fix exactly those.'},
  steps:[
    {id:'iam', toc:'Least-privilege review', title:'Review every permission', est:'≈ 50 min',
     body:`<p>List every IAM user and role in your account. For each one, write what it needs to do, and cut its policy down to just that — specific actions on specific resource ARNs.</p>
      <ul>
        <li>Your own IAM user: replace admin with what you actually use, or move to IAM Identity Center.</li>
        <li>App Runner, Lambda, Scheduler and the CI role: check each against your inventory.</li>
      </ul>
      <div class="note"><span class="i">🔍</span><p>Use <b>IAM Access Analyzer</b> and each role’s "last accessed" view to find permissions that are never used.</p></div>`},
    {id:'secrets', toc:'Secrets Manager', title:'Move secrets to Secrets Manager', est:'≈ 40 min',
     body:`<p>Store the backend’s secrets in Secrets Manager and reference them from App Runner with <code>runtime_environment_secrets</code> (the secret’s ARN), instead of plain <code>runtime_environment_variables</code>. Give the instance role <code>secretsmanager:GetSecretValue</code> on those secrets only.</p>
      <div class="note warn"><span class="i">⚠️</span><p>If a secret was ever committed to git — even briefly — <b>rotate it</b>. Deleting the commit does not un-leak it.</p></div>`},
    {id:'defend', toc:'Rate limits & dependencies', title:'Let the backend defend itself', est:'≈ 40 min',
     body:`<ul>
        <li>Add <b>rate limiting</b> per user or IP (e.g. <code>slowapi</code> for FastAPI, <code>express-rate-limit</code> for Node). The import endpoint especially.</li>
        <li>Turn on <b>Dependabot</b> alerts and add a dependency check (<code>pip-audit</code> / <code>npm audit</code>) to CI.</li>
        <li>Re-check CORS: only your real front-end origins, no wildcard.</li>
      </ul>`},
    {id:'staging', toc:'Build staging', title:'Build staging from the same code', est:'≈ 60 min',
     body:`<p>Make your Terraform environment-aware, then create staging alongside production:</p>
      <pre class="code">terraform workspace new staging
terraform apply -var-file=staging.tfvars
<span class="c"># resource names include the environment, e.g.</span>
<span class="c"># name = format("fitness-%s", terraform.workspace)</span></pre>
      <p>Point staging at your <b>dev Supabase project</b> from week 14 and a staging Vercel preview. Production data never touches staging.</p>
      <div class="decision"><div class="dh"><span class="tag">Decide</span> How changes get promoted</div>
        <p>Does a merge deploy to staging automatically and production on a manual approval? Or production on a git tag? How do database migrations follow the same path?</p>
        <p><b>Your call:</b> your promotion flow, written in <code>ARCH.md</code>.</p></div>`},
    {id:'promote', toc:'Promote a change', title:'Promote a real change', est:'≈ 30 min',
     body:`<p>Ship one small change the new way: staging first, check it, then production. Pause staging when you’re not using it to save cost:</p>
      <pre class="code">aws apprunner pause-service  --service-arn STAGING_ARN
aws apprunner resume-service --service-arn STAGING_ARN</pre>
      <div class="note tip"><span class="i">🚀</span><p><b>Ship:</b> two environments from one codebase, and a system that holds up to more than good intentions.</p></div>`},
  ],
  done:[
    'Every role’s policy is scoped to specific actions and resources, and you can justify each one.',
    'Backend secrets are referenced from Secrets Manager; none are plain env vars.',
    'Rate limiting is on, and dependency checks run in CI.',
    'Staging exists from the same Terraform, using the dev Supabase project.',
    'One change went staging → production following your documented flow.',
  ],
  demo:[
    'Show one policy before and after tightening it.',
    'Show a secret referenced by ARN in Terraform — and no value anywhere in git.',
    'Hit the rate limit live and show the response.',
    'Show staging and production side by side, from one codebase.',
    'Explain your promotion flow.',
  ],
  faqs:[
    {q:'I tightened a policy and something broke', a:'Good — now you know it was needed. Read the AccessDenied message in the logs (it names the missing action), add exactly that, and note it in your inventory.'},
    {q:'Staging doubles my AWS cost', a:'Pause the staging App Runner service when you aren’t using it, keep it at the smallest size, and destroy it entirely after demo day.'},
    {q:'Workspaces or separate folders for environments?', a:'Both are valid. Workspaces are simpler for two near-identical environments; separate folders suit environments that differ a lot. Pick one and explain why in ARCH.md.'},
  ],
  prev:{href:'week-18.html', label:'Week 18 · Watch it run'},
  next:{href:'week-20.html', label:'Week 20 · Demo day: destroy & rebuild'},
},
// ===================== WEEK 20 =====================
{
  num:'20', accent:'amber', phase:'Demo day',
  title:'Demo day: destroy & rebuild',
  desc:'Week 20 of the bootcamp (Part 2): present the product you now operate, prove your infrastructure as code by destroying and rebuilding it, write a reflection, and tear everything down cleanly.',
  time:'≈ 3 hours', ship:'a live demo, a write-up, and a <b>clean teardown</b>',
  lead:'Eight weeks ago your app worked. Now it is built from code, deploys itself, has two real features that use the cloud, tells you when it breaks, and has a staging environment. Today you show all of that — including the boldest proof there is: <b>destroying the infrastructure and rebuilding it from code</b>.',
  objectives:[
    'A clear demo of the product <b>and</b> how it is operated.',
    'A <b>destroy-and-rebuild</b> of your infrastructure from code.',
    'A short written <b>reflection</b> on Part 2.',
    'All paid AWS resources <b>torn down</b> — both environments.',
    'You can explain every resource, role and pipeline step you built.',
  ],
  intro:{cls:'', icon:'🎉', html:'<b>You went from "it works on the internet" to "it runs like a product".</b> Today is about telling that story — and ending clean.'},
  steps:[
    {id:'story', toc:'Build your demo story', title:'Build your demo story', est:'≈ 30 min',
     body:`<p>Lead with the product: import a CSV, show the weekly email. Then show how it’s run: the pipeline, the alarms, staging vs production, the Terraform code.</p>
      <div class="decision"><div class="dh"><span class="tag">Decide</span> Your proudest piece, and your rebuild</div>
        <p>Which part of Part 2 are you proudest of? Which would you design differently with what you know now?</p>
        <p><b>Your call:</b> the story you tell.</p></div>`},
    {id:'rebuild', toc:'Destroy & rebuild', title:'The destroy-and-rebuild', est:'≈ 40 min',
     body:`<p>Rehearse this first. On demo day, run it live (or show a recording if time is short):</p>
      <pre class="code">terraform workspace select staging
terraform destroy -var-file=staging.tfvars
terraform apply   -var-file=staging.tfvars
curl https://NEW-STAGING-URL/health</pre>
      <div class="note"><span class="i">🗣️</span><p>While Terraform runs, narrate the plan: what it creates, in what order, and why. That’s more impressive than the result.</p></div>`},
    {id:'writeup', toc:'Write the reflection', title:'Write the reflection', est:'≈ 30 min',
     body:`<p>Add a Part 2 section to <code>WRITEUP.md</code>: the hardest problem, what the incident drill taught you, one security fix you’re glad you made, one thing the AI got wrong, and what you’d build next.</p>`},
    {id:'teardown', toc:'Tear everything down', title:'Tear everything down', est:'≈ 30 min',
     body:`<p>Switch off the meter — both environments:</p>
      <pre class="code">terraform workspace select staging
terraform destroy -var-file=staging.tfvars
terraform workspace select default
terraform destroy</pre>
      <p>Then delete what Terraform doesn’t manage: empty and remove the <b>state bucket</b> last, and check the Billing dashboard and each service console.</p>
      <div class="note warn"><span class="i">⚠️</span><p><b>Deleting is permanent.</b> Double-check the account and workspace before each destroy. Keep the free tiers (Vercel, Supabase) if you want a portfolio link.</p></div>`},
    {id:'ship', toc:'Ship it & celebrate', title:'Ship the write-up & celebrate', est:'≈ 15 min',
     body:`<p>Commit the write-up and make a final, clean push. Your repo now holds everything needed to bring the whole system back — app, infrastructure, pipeline, runbook.</p>
      <div class="note tip"><span class="i">✅</span><p><b>You did it:</b> a product you built, ship automatically, monitor, secure — and can rebuild from nothing with one command.</p></div>`},
  ],
  done:[
    'You demoed both features on the live app and explained how it is operated.',
    'You destroyed and rebuilt an environment from Terraform.',
    'The Part 2 reflection is committed.',
    'All paid AWS resources (both environments + state bucket) are deleted and confirmed in Billing.',
    'You can explain every resource, role and pipeline step.',
  ],
  demo:[
    'Import a CSV and show a weekly email on the live app.',
    'Destroy and rebuild staging, narrating the plan.',
    'Show the pipeline, an alarm and the runbook.',
    'One security fix and one thing the AI got wrong.',
    'What you’d build in v3.',
  ],
  faqs:[
    {q:'terraform destroy fails on the S3 bucket', a:'Terraform won’t delete a bucket that still contains files unless force_destroy is set. Empty it first (aws s3 rm s3://BUCKET --recursive) or set force_destroy = true for learning buckets.'},
    {q:'How do I know AWS is really off?', a:'Check Billing, then App Runner, Lambda, S3, ECR, Secrets Manager and CloudWatch in each region you used. A quiet budget alert over the following days confirms it.'},
    {q:'Can I put this on my portfolio?', a:'Yes — link the repo, the write-up and a short recording of the destroy-and-rebuild. Being able to explain how you operate a system stands out even more than building one.'},
  ],
  prev:{href:'week-19.html', label:'Week 19 · Secure it & add staging'},
  next:{href:'../index.html#roadmap', label:'Part 2 complete 🎉 · Back to the roadmap'},
},
];
