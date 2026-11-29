import { spawn } from "node:child_process";
import { mkdir, rm } from "node:fs/promises";

type VideoJob = {
  id: string;
  invitation_id: string;
  owner_id: string;
  status: string;
};

type Invitation = {
  id: string;
  config: {
    groom_name?: string;
    bride_name?: string;
    event_title?: string;
    event_date?: string;
    venue?: string;
  };
};

const supabaseUrl = process.env["SUPABASE_URL"];
const supabaseKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];
const pollInterval = Number(process.env["INVITATION_VIDEO_POLL_INTERVAL_MS"] || 10000);

if (!supabaseUrl || !supabaseKey) {
  throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.");
}

function rest(path: string, options: RequestInit = {}) {
  return fetch(`${supabaseUrl}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: supabaseKey!,
      Authorization: `Bearer ${supabaseKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...options.headers,
    },
  });
}

async function updateJob(id: string, values: Record<string, unknown>) {
  await rest(`invitation_video_jobs?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ ...values, updated_at: new Date().toISOString() }),
  });
}

function renderPlaceholder(
  job: VideoJob,
  invitation: Invitation,
  outputPath: string,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const names = `${invitation.config.groom_name || "Groom"} and ${invitation.config.bride_name || "Bride"}`;
    const event = invitation.config.event_title || "Wedding Invitation";
    const child = spawn(
      "ffmpeg",
      [
        "-y",
        "-f",
        "lavfi",
        "-i",
        "color=c=0x080808:s=720x1280:d=8",
        "-vf",
        `drawtext=text='${names.replace(/'/g, "")}':fontcolor=white:fontsize=54:x=(w-text_w)/2:y=(h-text_h)/2-80,drawtext=text='${event.replace(/'/g, "")}':fontcolor=0xD6B878:fontsize=32:x=(w-text_w)/2:y=(h-text_h)/2+20`,
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        "-shortest",
        outputPath,
      ],
      { stdio: "inherit" },
    );
    child.on("error", reject);
    child.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(`FFmpeg exited with code ${code}`)),
    );
  });
}

async function claimJob(job: VideoJob) {
  await updateJob(job.id, { status: "processing" });
  const invitationResponse = await rest(
    `invitation_invitations?id=eq.${encodeURIComponent(job.invitation_id)}&select=id,config`,
  );
  if (!invitationResponse.ok) throw new Error("Could not retrieve invitation configuration.");
  const invitations = (await invitationResponse.json()) as Invitation[];
  const invitation = invitations[0];
  if (!invitation) throw new Error("Invitation not found.");
  await mkdir("/tmp/bargazal-invitation-videos", { recursive: true });
  const outputPath = `/tmp/bargazal-invitation-videos/${job.id}.mp4`;
  await renderPlaceholder(job, invitation, outputPath);
  await rm(outputPath, { force: true });
  await updateJob(job.id, { status: "completed" });
}

async function poll() {
  const response = await rest(
    "invitation_video_jobs?status=eq.queued&select=id,invitation_id,owner_id,status&order=created_at.asc&limit=1",
  );
  if (!response.ok) throw new Error(`Queue query failed: ${response.status}`);
  const jobs = (await response.json()) as VideoJob[];
  const job = jobs[0];
  if (!job) return;
  try {
    await claimJob(job);
  } catch (error) {
    await updateJob(job.id, {
      status: "failed",
      error: error instanceof Error ? error.message : "Rendering failed",
    });
  }
}

console.log("Bargazal Digital Invitations video worker started.");
setInterval(() => {
  void poll().catch((error) => console.error(error));
}, pollInterval);
