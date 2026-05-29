import { profile } from "@/data/portfolio";

export type ContactFormData = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type FormSubmitResponse = {
  success?: string | boolean;
  message?: string;
};

export async function submitContactForm(data: ContactFormData): Promise<void> {
  const response = await fetch(
    `https://formsubmit.co/ajax/${encodeURIComponent(profile.email)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
        _replyto: data.email,
        _subject: `Portfolio: ${data.subject}`,
        _template: "table",
      }),
    }
  );

  if (!response.ok) {
    throw new Error("Unable to send message.");
  }

  const result = (await response.json()) as FormSubmitResponse;
  const ok = result.success === true || result.success === "true";

  if (!ok) {
    throw new Error(result.message ?? "Unable to send message.");
  }
}
