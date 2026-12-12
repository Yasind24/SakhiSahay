import { useState } from "react";
import { useText } from "./AccessBar";

export default function ReportCentre({ id }: { id: number }) {
  const t = useText();
  const [status, setStatus] = useState<"ready" | "sending" | "sent" | "failed">(
    "ready",
  );
  return (
    <details className="mb-6 rounded-xl border border-rose-200 p-4 text-sm text-rose-900 bg-white">
      <summary className="font-semibold cursor-pointer">
        {t(
          "Check or report a listing",
          "जानकारी जाँचें या गलती बताएँ",
          "माहिती तपासा किंवा चूक कळवा",
        )}
      </summary>
      <p className="mt-3">
        {t(
          "Details may change. Compare with the",
          "जानकारी बदल सकती है। यहाँ जाँचें",
          "माहिती बदलू शकते. येथे तपासा",
        )}{" "}
        <a
          href="https://spniwcd.wcd.gov.in/one-stop-centre-header/documents"
          target="_blank"
          rel="noreferrer"
          className="underline"
        >
          {t(
            "government OSC directory",
            "सरकारी केंद्र सूची",
            "सरकारी केंद्र यादी",
          )}
        </a>
        .
      </p>
      <p className="my-3">
        {t(
          "Send the centre ID and issue to the directory team for review. This does not request help.",
          "समीक्षा के लिए केंद्र का नंबर और गलती का प्रकार भेजें। यहाँ सहायता नहीं माँगी जा सकती।",
          "तपासणीसाठी केंद्र क्रमांक आणि चुकीचा प्रकार पाठवा. येथे मदत मागता येत नाही.",
        )}
      </p>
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
            aria-label={t("Issue", "गलती", "चूक")}
            defaultValue=""
            className="p-2 border rounded-lg"
            disabled={status === "sending"}
          >
            <option disabled value="">
              {t("Choose an issue", "गलती चुनें", "चूक निवडा")}
            </option>
            <option value="address">
              {t("Incorrect address", "ग़लत पता", "चुकीचा पत्ता")}
            </option>
            <option value="pin">
              {t("Misplaced pin", "नक्शे में गलती", "नकाशावर चूक")}
            </option>
            <option value="contact">
              {t("Outdated contact", "पुराना संपर्क", "जुना संपर्क")}
            </option>
            <option value="closed">
              {t("Closed centre", "बंद केंद्र", "बंद केंद्र")}
            </option>
            <option value="duplicate">
              {t("Duplicate listing", "दोहरी प्रविष्टि", "दुबार नोंद")}
            </option>
          </select>
          <button
            disabled={status === "sending"}
            className="rounded-lg bg-rose-700 text-white px-4 py-2"
          >
            {t("Send report", "रिपोर्ट भेजें", "अहवाल पाठवा")}
          </button>
        </form>
      )}
      <div role="status">
        {status === "failed" &&
          t(
            "Could not send. Check your connection and retry.",
            "रिपोर्ट नहीं गई। इंटरनेट जाँचकर फिर भेजें।",
            "अहवाल गेला नाही. इंटरनेट तपासून पुन्हा पाठवा.",
          )}
        {status === "sent" &&
          t("Report sent for review.", "रिपोर्ट भेजी गई।", "अहवाल पाठवला.")}
      </div>
    </details>
  );
}
