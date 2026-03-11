# Summary: Ticket Creation & KB Deflection (03-02)

Implementado o fluxo completo de criação de chamados pelo portal, incluindo sugestões inteligentes da Base de Conhecimento e upload de anexos.

## Accomplishments

### Server Actions
- **createTicket:** Action para criação de chamados com validação Zod, resolução automática de `tenant_id` e persistência de anexos via comentários de sistema.
- **KB Search:** Action `searchKbArticles` que utiliza a função RPC `search_knowledge_articles` para busca em texto completo (FTS) em português.
- **getCategories:** Action para carregar as categorias do inquilino atual.

### UI Components
- **Ticket Form:** Formulário completo com validação, integração com upload de arquivos e sugestões da KB em tempo real.
- **KB Suggestions:** Componente que exibe artigos relevantes enquanto o usuário digita o assunto, visando reduzir o volume de chamados (deflexão).
- **File Upload:** Interface de drag-and-drop utilizando `react-dropzone`, com limites de tamanho e tipo de arquivo, integrada ao Supabase Storage.
- **New Ticket Page:** Página centralizadora que hospeda o formulário com o estilo visual da marca.

## Technical Details

### Files Created/Modified
- `src/lib/actions/portal/tickets.ts`: Action de criação de tickets.
- `src/lib/actions/portal/knowledge.ts`: Actions de busca KB e categorias.
- `src/components/portal/ticket-form.tsx`: Formulário principal.
- `src/components/portal/kb-suggestions.tsx`: Componente de sugestão de artigos.
- `src/components/portal/file-upload.tsx`: Componente de upload de arquivos.
- `src/app/(portal)/portal/tickets/new/page.tsx`: Página de novo chamado.

## Verification Results
- Suporte a upload de múltiplos arquivos (até 10MB/cada).
- Sugestões da KB aparecem após 3 caracteres no título.
- Prioridade do ticket fixada internamente em 'medium' (conforme regra de negócio para solicitantes).
- Redirecionamento automático e feedback visual via toasts após a criação.
