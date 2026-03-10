-- Migration: automation trigger on tickets
-- Phase 7 Plan 01 - Administration foundations
-- Evaluates active automation rules on ticket creation (BEFORE INSERT)

CREATE OR REPLACE FUNCTION public.evaluate_automations()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  rule record;
  condition_item jsonb;
  action_item jsonb;
  all_conditions_met boolean;
  ticket_value text;
BEGIN
  -- Loop through active automation rules
  FOR rule IN
    SELECT id, conditions AS rule_conditions, actions AS rule_actions
    FROM public.automations
    WHERE is_active = true
  LOOP
    all_conditions_met := true;

    -- Evaluate each condition (AND logic)
    FOR condition_item IN SELECT * FROM jsonb_array_elements(rule.rule_conditions)
    LOOP
      -- Get the ticket field value
      CASE condition_item->>'field'
        WHEN 'priority' THEN
          ticket_value := NEW.priority;
        WHEN 'category_id' THEN
          ticket_value := NEW.category_id::text;
        WHEN 'organization_id' THEN
          ticket_value := NEW.organization_id::text;
        ELSE
          ticket_value := NULL;
      END CASE;

      -- Evaluate operator
      CASE condition_item->>'operator'
        WHEN 'equals' THEN
          IF ticket_value IS DISTINCT FROM condition_item->>'value' THEN
            all_conditions_met := false;
          END IF;
        WHEN 'not_equals' THEN
          IF ticket_value IS NOT DISTINCT FROM condition_item->>'value' THEN
            all_conditions_met := false;
          END IF;
        WHEN 'in' THEN
          IF NOT EXISTS (
            SELECT 1 FROM jsonb_array_elements_text(condition_item->'value') AS v
            WHERE v = ticket_value
          ) THEN
            all_conditions_met := false;
          END IF;
        ELSE
          all_conditions_met := false;
      END CASE;

      EXIT WHEN NOT all_conditions_met;
    END LOOP;

    -- Execute actions if all conditions met
    IF all_conditions_met THEN
      FOR action_item IN SELECT * FROM jsonb_array_elements(rule.rule_actions)
      LOOP
        CASE action_item->>'type'
          WHEN 'assign_department' THEN
            NEW.department_id := (action_item->'params'->>'department_id')::uuid;
          WHEN 'change_priority' THEN
            NEW.priority := action_item->'params'->>'priority';
          WHEN 'add_tag' THEN
            NEW.tags := array_append(
              COALESCE(NEW.tags, ARRAY[]::text[]),
              action_item->'params'->>'tag'
            );
          WHEN 'send_email' THEN
            -- Insert into notifications table for async delivery
            INSERT INTO public.notifications (
              user_id, type, title, data, created_at
            ) VALUES (
              NEW.requester_id,
              'automation_email',
              'Notificacao automatica',
              jsonb_build_object(
                'ticket_id', NEW.id,
                'template', action_item->'params'->>'template'
              ),
              now()
            );
        END CASE;
      END LOOP;
    END IF;
  END LOOP;

  RETURN NEW;
END;
$$;

-- BEFORE INSERT trigger so we can modify NEW values
CREATE TRIGGER trigger_evaluate_automations
  BEFORE INSERT ON public.tickets
  FOR EACH ROW
  EXECUTE FUNCTION public.evaluate_automations();
