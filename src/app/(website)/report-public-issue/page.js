import React from "react";
import CitizenPortalForm from "@/components/citizen/CitizenPortalForm";
import { SITE_URL } from "@/utils/constants/jalna.constant";

export const metadata = {
  title: "Report a Public Issue | सार्वजनिक समस्या नोंदवा",
  description:
    "रस्ते, पाणी टंचाई, वीज, कचरा, गटार, शाळा आणि रुग्णालय विषयक नागरी समस्या जालना लोकज्योतवर नोंदवा.",
  alternates: { canonical: `${SITE_URL}/report-public-issue` },
};

export default function ReportPublicIssuePage() {
  return (
    <CitizenPortalForm
      submissionType="public_issue"
      badge="Civic Watch"
      title="Report a Public Issue (सार्वजनिक समस्या नोंदवा)"
      subtitle="रस्ते, पाणी टंचाई, वीज पुरवठा, कचरा-गटार, शाळा किंवा आरोग्य सुविधा याबाबतच्या नागरी समस्या फोटोसह नोंदवा."
      guidelines={[
        "Civic reports help bring public infrastructure issues to local authorities' attention.",
        "Every report goes through editorial verification before any public coverage.",
        "Personal contact details of complainants are kept strictly confidential.",
        "Upload clear photos of the civic issue (optional, max 2MB) to help verification.",
      ]}
    />
  );
}
