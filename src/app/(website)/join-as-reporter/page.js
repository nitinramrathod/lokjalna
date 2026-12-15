import React from "react";
import CitizenPortalForm from "@/components/citizen/CitizenPortalForm";
import { SITE_URL } from "@/utils/constants/jalna.constant";

export const metadata = {
  title: "Become a Reporter | जालना लोकज्योत पत्रकार बना",
  description:
    "जालना जिल्ह्यातील तालुका व गाव पातळीवर जालना लोकज्योतचे प्रतिनिधी आणि पत्रकार म्हणून काम करण्यासाठी अर्ज करा.",
  alternates: { canonical: `${SITE_URL}/join-as-reporter` },
};

export default function JoinAsReporterPage() {
  return (
    <CitizenPortalForm
      submissionType="reporter_application"
      badge="Reporter Recruitment"
      title="Become a Local Reporter (स्थानिक पत्रकार बना)"
      subtitle="जालना शहर, सर्व 8 तालुके आणि ग्रामीण भागातील प्रामाणिक, जिज्ञासू आणि समाजहितासाठी लिहिणाऱ्या पत्रकारांसाठी आमचे व्यासपीठ खुले आहे."
      guidelines={[
        "All applications are reviewed by the Jalna Lokjyot Editorial Board before approval.",
        "Reporters must follow strict fact-checking and unbiased reporting standards.",
        "Your mobile number is used strictly for editorial verification and never published publicly.",
        "Plagiarism, unverified rumors, or paid/biased promotion leads to immediate disqualification.",
      ]}
    />
  );
}
