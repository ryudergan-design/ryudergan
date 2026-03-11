import * as React from 'react';
import { Button, Section, Text, Heading } from '@react-email/components';
import { BaseLayout } from './base-layout';

interface TicketRepliedEmailProps {
  ticketTitle: string;
  ticketId: string;
  replierName: string;
  replyPreview: string;
  ticketUrl: string;
}

export const TicketRepliedEmail = ({
  ticketTitle,
  ticketId,
  replierName,
  replyPreview,
  ticketUrl,
}: TicketRepliedEmailProps) => {
  return (
    <BaseLayout previewText={`Nova resposta no ticket: ${ticketTitle}`}>
      <Heading style={h1}>Nova Resposta no Ticket</Heading>
      <Text style={text}>
        Olá, <strong>{replierName}</strong> enviou uma nova resposta no ticket <strong>#{ticketId}</strong>.
      </Text>
      <Section style={replyBox}>
        <Text style={replyText}>"{replyPreview}"</Text>
      </Section>
      <Section style={btnContainer}>
        <Button style={button} href={ticketUrl}>
          Ver Ticket
        </Button>
      </Section>
    </BaseLayout>
  );
};

const h1 = {
  color: '#1E3A5F',
  fontSize: '24px',
  fontWeight: 'bold',
  textAlign: 'center' as const,
  margin: '30px 0',
};

const text = {
  color: '#333',
  fontSize: '16px',
  lineHeight: '26px',
};

const replyBox = {
  backgroundColor: '#f3f4f6',
  borderRadius: '8px',
  padding: '20px',
  marginBottom: '32px',
};

const replyText = {
  color: '#4b5563',
  fontSize: '14px',
  fontStyle: 'italic',
  lineHeight: '24px',
  margin: '0',
};

const btnContainer = {
  textAlign: 'center' as const,
};

const button = {
  backgroundColor: '#1E3A5F',
  borderRadius: '4px',
  color: '#fff',
  fontSize: '16px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'block',
  width: '200px',
  padding: '12px 0',
  margin: '0 auto',
};
