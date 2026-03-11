import * as React from 'react';
import { Button, Section, Text, Heading } from '@react-email/components';
import { BaseLayout } from './base-layout';

interface TicketAssignedEmailProps {
  ticketTitle: string;
  ticketId: string;
  assigneeName: string;
  assignerName: string;
  ticketUrl: string;
}

export const TicketAssignedEmail = ({
  ticketTitle,
  ticketId,
  assigneeName,
  assignerName,
  ticketUrl,
}: TicketAssignedEmailProps) => {
  return (
    <BaseLayout previewText={`Ticket atribuído a você: ${ticketTitle}`}>
      <Heading style={h1}>Ticket Atribuído a Você</Heading>
      <Text style={text}>
        Olá <strong>{assigneeName}</strong>, <strong>{assignerName}</strong> atribuiu o ticket <strong>#{ticketId}</strong> para você.
      </Text>
      <Section style={ticketDetails}>
        <Text style={detailsLabel}>TÍTULO DO TICKET</Text>
        <Text style={detailsValue}>{ticketTitle}</Text>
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

const ticketDetails = {
  backgroundColor: '#f9fafb',
  borderRadius: '4px',
  padding: '24px',
  marginBottom: '32px',
};

const detailsLabel = {
  color: '#6b7280',
  fontSize: '12px',
  fontWeight: 'bold',
  textTransform: 'uppercase' as const,
  marginBottom: '4px',
};

const detailsValue = {
  color: '#111827',
  fontSize: '16px',
  fontWeight: 'bold',
  marginBottom: '16px',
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
