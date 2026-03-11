import { Resend } from 'resend';
import { render } from '@react-email/render';
import { createAdminClient } from '@/lib/supabase/admin';
import * as React from 'react';

// Email Templates
import { TicketCreatedEmail } from './email-templates/ticket-created';
import { TicketAssignedEmail } from './email-templates/ticket-assigned';
import { TicketRepliedEmail } from './email-templates/ticket-replied';
import { TicketResolvedEmail } from './email-templates/ticket-resolved';

const resend = new Resend(process.env.RESEND_API_KEY);

export type NotificationEvent = 
  | 'ticket_created' 
  | 'ticket_assigned' 
  | 'ticket_replied' 
  | 'ticket_resolved';

interface SendNotificationParams {
  event: NotificationEvent;
  tenantId: string;
  recipientEmail: string;
  recipientName?: string;
  data: any; // Context-specific data for the templates
}

/**
 * Dispatcher for notifications.
 * Checks tenant settings and user preferences before sending.
 */
export async function sendNotification({
  event,
  tenantId,
  recipientEmail,
  recipientName,
  data,
}: SendNotificationParams) {
  try {
    const supabase = createAdminClient();

    // 1. Check if email notification is enabled for this event in the tenant
    const { data: settings, error: settingsError } = await supabase
      .from('notification_settings')
      .select('email_enabled, in_app_enabled')
      .eq('tenant_id', tenantId)
      .eq('event_type', event)
      .single();

    if (settingsError || !settings?.email_enabled) {
      // In-app notifications could be handled here as a fallback/parallel channel
      // For now, we focus on the email pipeline
      return;
    }

    // 2. Fetch email template overrides from DB
    const { data: templateOverride } = await supabase
      .from('email_templates')
      .select('subject, body')
      .eq('tenant_id', tenantId)
      .eq('event_type', event)
      .maybeSingle();

    // 3. Prepare Email Content
    let subject = templateOverride?.subject || getDefaultSubject(event, data);
    let reactElement: React.ReactElement;

    // We use the React Email components as the base.
    // If a DB override body exists, we could try to inject it or use it as a text-only fallback.
    // For V1, we prioritize the React Email branded templates.
    switch (event) {
      case 'ticket_created':
        reactElement = React.createElement(TicketCreatedEmail, {
          ticketTitle: data.ticketTitle,
          ticketId: data.ticketId,
          requesterName: data.requesterName,
          ticketUrl: data.ticketUrl,
        });
        break;
      case 'ticket_assigned':
        reactElement = React.createElement(TicketAssignedEmail, {
          ticketTitle: data.ticketTitle,
          ticketId: data.ticketId,
          assigneeName: recipientName || 'Atendente',
          assignerName: data.assignerName,
          ticketUrl: data.ticketUrl,
        });
        break;
      case 'ticket_replied':
        reactElement = React.createElement(TicketRepliedEmail, {
          ticketTitle: data.ticketTitle,
          ticketId: data.ticketId,
          replierName: data.replierName,
          replyPreview: data.replyPreview,
          ticketUrl: data.ticketUrl,
        });
        break;
      case 'ticket_resolved':
        reactElement = React.createElement(TicketResolvedEmail, {
          ticketTitle: data.ticketTitle,
          ticketId: data.ticketId,
          resolverName: data.resolverName,
          ticketUrl: data.ticketUrl,
        });
        break;
      default:
        return;
    }

    // 4. Render and Send
    const html = await render(reactElement);

    if (!process.env.RESEND_API_KEY) {
      console.warn('[sendNotification] Missing RESEND_API_KEY. Skipping email send.');
      return;
    }

    const { error: sendError } = await resend.emails.send({
      from: 'I9 Desk <notifications@resend.dev>', // Should be a verified domain in production
      to: recipientEmail,
      subject: subject,
      html: html,
    });

    if (sendError) {
      console.error('[sendNotification] Resend error:', sendError);
    }

  } catch (error) {
    // Fire-and-forget: we don't want to block the main action if notification fails
    console.error('[sendNotification] Unexpected error:', error);
  }
}

function getDefaultSubject(event: NotificationEvent, data: any): string {
  switch (event) {
    case 'ticket_created':
      return `[#${data.ticketId}] Novo Ticket: ${data.ticketTitle}`;
    case 'ticket_assigned':
      return `[#${data.ticketId}] Ticket Atribuído a Você: ${data.ticketTitle}`;
    case 'ticket_replied':
      return `[#${data.ticketId}] Nova Resposta: ${data.ticketTitle}`;
    case 'ticket_resolved':
      return `[#${data.ticketId}] Ticket Resolvido: ${data.ticketTitle}`;
    default:
      return 'I9 Desk Notificação';
  }
}
