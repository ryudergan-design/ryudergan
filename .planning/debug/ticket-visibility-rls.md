# Correção de Visibilidade de Tickets para Administradores (RLS)

## Objetivo
Corrigir a lacuna nas políticas de Row Level Security (RLS) que impede que administradores e atendentes de organizações normais visualizem tickets criados por outros membros do mesmo tenant.

## Contexto e Problema
Atualmente, as políticas de `SELECT` para a tabela `tickets` permitem:
1. Membros da organização 'i9' (operador) vejam tudo.
2. Qualquer outro usuário veja apenas os tickets onde ele é o `requester_id`.

**Impacto:** Um Admin de uma organização cliente não consegue gerenciar os chamados da sua própria equipe, a menos que ele mesmo os tenha criado.

## Solução Proposta
Adicionar políticas explícitas que concedam acesso de leitura e atualização para usuários com papel `admin` ou `atendente` dentro do seu próprio `tenant_id`.

### Mudanças no Banco de Dados (Supabase)
Criar uma nova migração `20260310000033_fix_rls_tenant_staff_comprehensive.sql`:

1.  **Tickets:**
    - Nova política `tickets_select_tenant_staff` para SELECT.
    - Nova política `tickets_update_tenant_staff` para UPDATE.
2.  **Comentários:**
    - Atualizar `comments_select_ticket_viewer` para permitir que staffs do tenant vejam comentários (incluindo notas internas).
3.  **Histórico:**
    - Atualizar `history_select_ticket_viewer` para permitir que staffs do tenant vejam o histórico.

## Verificação
Após a aplicação:
1. Um usuário com papel `admin` deve conseguir listar todos os tickets onde `tenant_id` coincide com seu `organization_id`.
2. Um usuário com papel `solicitante` continua vendo apenas seus próprios tickets.
3. Membros da 'i9' continuam com acesso global.
