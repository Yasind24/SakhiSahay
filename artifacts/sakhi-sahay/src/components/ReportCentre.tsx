import { useState } from "react";
import { useText } from "./AccessBar";

export default function ReportCentre({ id }: { id: number }) {
  const t = useText();
  const [status, setStatus] = useState<"ready" | "sending" | "sent" | "failed">(
    "ready",
  );
  return (
    <details className="mb-6 rounded-xl border border-rose-200 p-4 text-sm text-rose-900 bg-white">
      <summary className="font-semibold cursor-pointer">{t("review")}</summary>
      <p className="mt-3">
        {t("compare")}{" "}
        <a
          href="https://spniwcd.wcd.gov.in/one-stop-centre-header/documents"
          target="_blank"
          rel="noreferrer"
          className="underline"
        >
          {t("government")}
        </a>
        .
      </p>
      <p className="my-3">{t("reportInfo")}</p>
      {status !== "sent" && (
        <form
          name="centre-review"
          method="post"
          action="/__forms.html"
          className="flex flex-wrap gap-2"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            setStatus("sending");
            try {
              const response = await fetch("/__forms.html", {
                method: "POST",
                referrerPolicy: "no-referrer",
                body: new URLSearchParams({
                  "form-name": "centre-review",
                  centre: String(id),
                  issue: String(form.get("issue")),
                }),
              });
              setStatus(response.ok ? "sent" : "failed");
            } catch {
              setStatus("failed");
            }
          }}
        >
          <input type="hidden" name="form-name" value="centre-review" />
          <input type="hidden" name="centre" value={id} />
          <select
            required
            name="issue"
            aria-label={t("issue")}
            defaultValue=""
            className="p-2 border rounded-lg"
            disabled={status === "sending"}
          >
            <option disabled value="">
              {t("chooseIssue")}
            </option>
            <option value="address">{t("wrongAddress")}</option>
            <option value="pin">{t("wrongPin")}</option>
            <option value="contact">{t("oldContact")}</option>
            <option value="closed">{t("closed")}</option>
            <option value="duplicate">{t("duplicate")}</option>
          </select>
          <button
            disabled={status === "sending"}
            className="rounded-lg bg-rose-700 text-white px-4 py-2"
          >
            {t("send")}
          </button>
        </form>
      )}
      <div role="status">
        {status === "failed" && t("failed")}
        {status === "sent" && t("sent")}
      </div>
    </details>
  );
}
