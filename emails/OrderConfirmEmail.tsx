import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface OrderConfirmEmailProps {
  customerName?: string;
  planName: string;
  hostname: string;
  os: string;
  location: string;
  amount: string;
  billingCycle: string;
  ipAddress: string;
}

export function OrderConfirmEmail({
  customerName = "Cloud Developer",
  planName,
  hostname,
  os,
  location,
  amount,
  billingCycle,
  ipAddress,
}: OrderConfirmEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Your FuchurCloud VPS ({hostname}) is provisioned and ready!</Preview>
      <Body style={{ backgroundColor: "#030712", color: "#f1f5f9", fontFamily: "Inter, sans-serif", padding: "32px 16px" }}>
        <Container style={{ maxWidth: "560px", margin: "0 auto", backgroundColor: "#0d1117", border: "1px solid #1f2937", borderRadius: "16px", padding: "32px" }}>
          <Heading style={{ color: "#ffffff", fontSize: "24px", marginBottom: "8px" }}>
            FuchurCloud
          </Heading>
          <Text style={{ color: "#9ca3af", fontSize: "14px", marginTop: 0 }}>
            Hi {customerName}, your new VPS instance has been deployed and is now running.
          </Text>

          <Section style={{ backgroundColor: "#111827", borderRadius: "12px", padding: "20px", marginTop: "20px", border: "1px solid #312e81" }}>
            <Text style={{ color: "#818cf8", fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px", margin: "0 0 8px 0" }}>
              Instance Details
            </Text>
            <Text style={{ color: "#ffffff", fontSize: "14px", margin: "4px 0" }}>
              Plan: <strong>{planName}</strong> ({billingCycle})
            </Text>
            <Text style={{ color: "#ffffff", fontSize: "14px", margin: "4px 0" }}>
              Hostname: <strong>{hostname}</strong>
            </Text>
            <Text style={{ color: "#ffffff", fontSize: "14px", margin: "4px 0" }}>
              IPv4 Address: <strong>{ipAddress}</strong>
            </Text>
            <Text style={{ color: "#ffffff", fontSize: "14px", margin: "4px 0" }}>
              OS: <strong>{os}</strong>
            </Text>
            <Text style={{ color: "#ffffff", fontSize: "14px", margin: "4px 0" }}>
              Datacenter: <strong>{location}</strong>
            </Text>
            <Text style={{ color: "#10b981", fontSize: "14px", margin: "8px 0 0 0" }}>
              Amount Paid: <strong>{amount}</strong>
            </Text>
          </Section>

          <Hr style={{ borderColor: "#1f2937", margin: "24px 0" }} />
          <Text style={{ color: "#6b7280", fontSize: "12px" }}>
            Manage your server anytime from the FuchurCloud Console. Need help? Open a 24/7 support ticket in your dashboard.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
