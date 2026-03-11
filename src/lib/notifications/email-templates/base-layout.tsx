import * as React from 'react';
import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Preview,
  Section,
  Text,
  Heading,
} from '@react-email/components';

interface BaseLayoutProps {
  children: React.ReactNode;
  previewText?: string;
}

export const BaseLayout = ({
  children,
  previewText,
}: BaseLayoutProps) => {
  return (
    <Html>
      <Head />
      {previewText && <Preview>{previewText}</Preview>}
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Heading style={logo}>I9 Desk</Heading>
          </Section>
          <Section style={content}>
            {children}
          </Section>
          <Hr style={hr} />
          <Section style={footer}>
            <Text style={footerText}>
              Você recebeu esta notificação do I9 Desk.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

const main = {
  backgroundColor: '#f4f4f5',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif,"Apple Color Emoji","Segoe UI Emoji"',
};

const container = {
  margin: '0 auto',
  padding: '20px 0 48px',
  maxWidth: '600px',
  backgroundColor: '#ffffff',
  borderRadius: '8px',
  marginTop: '40px',
  marginBottom: '40px',
};

const header = {
  padding: '32px',
  textAlign: 'center' as const,
};

const logo = {
  fontSize: '24px',
  fontWeight: 'bold',
  color: '#1E3A5F',
  margin: '0',
};

const content = {
  padding: '0 32px 32px',
};

const hr = {
  borderColor: '#e5e7eb',
  margin: '20px 0',
};

const footer = {
  padding: '0 32px',
  textAlign: 'center' as const,
};

const footerText = {
  color: '#71717a',
  fontSize: '12px',
  lineHeight: '24px',
};
