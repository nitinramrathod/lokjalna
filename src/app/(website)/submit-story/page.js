import React from "react";
import CitizenPortalForm from "@/components/citizen/CitizenPortalForm";
import { SITE_URL } from "@/utils/constants/jalna.constant";

export const metadata = {
  title: "Submit Your Story | तुमची बातमी पाठवा",
  description:
    "जालना जिल्ह्यातील तुमच्या गावातील, शहरातील किंवा परिसरातील बातमी व छायाचित्रे जालना लोकज्योतकडे पाठवा.",
  alternates: { canonical: `${SITE_URL}/submit-story` },
};

export default function SubmitStoryPage() {
  return (
    <CitizenPortalForm
      submissionType="citizen_story"
      badge="Citizen Journalism"
      title="Submit Your Story (तुमची बातमी पाठवा)"
      subtitle="तुमच्या परिसरातील महत्त्वाची घटना, सामाजिक उपक्रम किंवा जनहिताची बातमी आम्हाला पाठवा. संपादकीय तपासणीनंतर ती प्रसिद्ध केली जाईल."
      guidelines={[
        "Every citizen story is saved as PENDING and verified by our editors before publication.",
        "Provide accurate dates, taluka/village details, and supporting evidence wherever possible.",
        "Do not submit unverified personal allegations or defamatory material.",
        "You will receive a unique reference number upon submission.",
      ]}
    />
  );
}
