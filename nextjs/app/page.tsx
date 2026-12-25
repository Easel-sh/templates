import { Suspense } from "react";
import { connection } from "next/server";

async function RenderedAt() {
  await connection();
  return <code>{new Date().toISOString()}</code>;
}

export default function Home() {
  return (
    <main>
      <h1>You&apos;re live on Easel</h1>
      <p>
        This Next.js app was deployed from a template. Connect GitHub and every push gets its own deployment.
      </p>
      <p className="muted">
        Rendered on the server at{" "}
        <Suspense fallback={<code>…</code>}>
          <RenderedAt />
        </Suspense>
      </p>
      <nav>
        <a href="https://easel.sh/docs/framework-guides/nextjs">Next.js on Easel</a>
        <a href="https://github.com/easel-sh/templates/tree/main/nextjs">Template source</a>
      </nav>
    </main>
  );
}
// pr593 bench 1 181221
// pr593 bench 2 181405
// pr593 bench 3 181519
// bench cold1 2026-12-24T19:22:57Z
// bench warm1 2026-12-24T19:25:36Z
// bench warm2 2026-12-24T19:26:23Z
// bench warm3 2026-12-24T19:27:10Z
// bench layer1 2026-12-24T19:35:14Z
// bench layer2 2026-12-24T19:36:31Z
// bench 609-check 2026-12-24T19:57:48Z
// bench optA-1 2026-12-24T20:27:45Z
// bench optA-2 2026-12-24T20:28:30Z
// bench warm dw1 1798150940
// bench warm dw2 1798150940
// bench matrix warm 1 2026-12-25T00:57:32Z
// bench matrix warm 2 2026-12-25T00:59:03Z
// bench iad1 warm s1 2026-12-25T03:04:40Z
// bench iad1 warm s2 2026-12-25T03:06:35Z
// bench iad1 warm s3 (rerun s1) 2026-12-25T03:18:26Z
// bench daytona d-warm-s1 2026-12-25T03:45:17Z
// bench daytona d-warm-s2 2026-12-25T03:46:44Z
// bench finalize warm 1 2026-12-25T05:06:32Z
// bench finalize warm 2 2026-12-25T05:07:44Z
// bench finalize warm 3 2026-12-25T05:08:56Z
// bench finalize warm 4 2026-12-25T05:10:08Z
// bench finalize warm 5 2026-12-25T05:11:20Z
// bench drive-build-cache A 2026-12-25T05:35:40Z
// bench drive-build-cache B 2026-12-25T05:36:24Z
// bench drive-build-cache C 2026-12-25T05:38:32Z
// bench drive-build-cache simpleD-0 2026-12-25T08:03:20Z
// bench drive-build-cache simpleD-1 2026-12-25T08:04:34Z
// bench drive-build-cache simpleD-2 2026-12-25T08:06:09Z
// bench drive-build-cache simpleD-3 2026-12-25T08:07:29Z
// bench drive-build-cache simpleD-4 2026-12-25T08:08:49Z
// bench drive-build-cache ageD-1 2026-12-25T08:16:01Z
// bench drive-build-cache ageD-2 2026-12-25T08:23:38Z
// bench drive-build-cache ageD-3 2026-12-25T08:31:04Z
// bench drive-build-cache i1-warm-simple-w0 2026-12-25T08:37:52Z
// bench drive-build-cache i1-warm-simple-w1 2026-12-25T08:38:20Z
// bench drive-build-cache i1-warm-simple-w2 2026-12-25T08:38:45Z
// bench drive-build-cache i1-warm-simple-w3 2026-12-25T08:39:13Z
// bench drive-build-cache i1-warm-simple-w4 2026-12-25T08:39:42Z
// bench drive-build-cache i1-warm-simple-w5 2026-12-25T08:40:11Z
// bench drive-build-cache i-ovl1-s 2026-12-25T08:44:38Z
// bench drive-build-cache i-ovl2-s 2026-12-25T08:45:16Z
// bench drive-build-cache i-ovl3-s 2026-12-25T08:45:53Z
// bench drive-build-cache d1-warm-simple-w0 2026-12-25T08:59:56Z
// bench drive-build-cache d1-warm-simple-w1 2026-12-25T09:01:41Z
// bench drive-build-cache d1-warm-simple-w2 2026-12-25T09:05:38Z
// bench drive-build-cache d1-warm-simple-w3 2026-12-25T09:07:20Z
// bench drive-build-cache d1-warm-simple-w4 2026-12-25T09:09:05Z
// bench drive-build-cache d1-warm-simple-w5 2026-12-25T09:10:50Z
// bench drive-build-cache b1-w0 2026-12-25T10:21:17Z
// bench drive-build-cache b1-w1 2026-12-25T10:21:46Z
// bench drive-build-cache b1-w2 2026-12-25T10:22:12Z
// bench drive-build-cache b1-w3 2026-12-25T10:22:39Z
// bench drive-build-cache b1-w4 2026-12-25T10:23:07Z
// bench drive-build-cache b1-w5 2026-12-25T10:23:33Z
// bench drive-build-cache d6-w0 2026-12-25T10:25:42Z
// bench drive-build-cache d6-w1 2026-12-25T10:30:32Z
// bench drive-build-cache d6-w2 2026-12-25T10:34:03Z
// bench drive-build-cache d6-w3 2026-12-25T10:37:50Z
// bench drive-build-cache check705-w1 2026-12-25T10:56:06Z
// bench drive-build-cache check705-w2 2026-12-25T10:56:31Z
// bench drive-build-cache check707-daytona 2026-12-25T11:11:18Z
// bench drive-build-cache check708-guard 2026-12-25T11:45:33Z
// bench drive-build-cache check705-p2 2026-12-25T11:54:52Z
// bench drive-build-cache check710-iad1 2026-12-25T12:00:15Z
// bench drive-build-cache base-simple-s0-warm 2026-12-25T12:16:57Z
// bench drive-build-cache x0-warm 2026-12-25T14:58:58Z
// bench drive-build-cache x0-warm 2026-12-25T15:01:10Z
