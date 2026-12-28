export type Role = "admin" | "operator" | "analyst" | "viewer" | "service" | "dmc_agent";

export interface ApiErrorBody {
  code: string;
  message: string;
  request_id?: string | null;
  details?: Record<string, unknown> | null;
}

export interface MeUser {
  id: string;
  firebase_uid: string;
  email: string | null;
  name: string | null;
  phone: string | null;
  picture: string | null;
  email_verified: boolean;
  is_verified: boolean;
  role: Role;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  last_login_at: string | null;
}

export interface RegisterResponse {
  user: MeUser;
  message: string;
  verification_token?: string | null;
}

export interface LoginResponse {
  user: MeUser;
  token: {
    uid: string;
    issuer: string | null;
    audience: string | null;
    expires_at: number | null;
    issued_at: number | null;
    email_verified: boolean;
  };
}

export interface MessageResponse {
  message: string;
  data?: Record<string, unknown> | null;
}

export interface CompanyAddress {
  postal_code?: string | null;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
}

export type ComplianceDocumentStatus = "pending" | "approved" | "rejected";

export interface CompanyComplianceFile {
  storage_key: string;
  public_url: string;
  filename: string;
  content_type: string;
  status?: ComplianceDocumentStatus;
  rejection_reason?: string | null;
  reviewed_at?: string | null;
  reviewed_by?: string | null;
}

export type CompanyDocumentKind = "operating_license" | "mtr" | "signature_authorization";

export interface Company {
  id: string;
  owner_user_id: string;
  legal_name: string;
  trade_name?: string | null;
  tax_id: string;
  email?: string | null;
  phone?: string | null;
  legal_representative?: string | null;
  address?: CompanyAddress | null;
  country: string;
  website?: string | null;
  description?: string | null;
  logo_storage_key?: string | null;
  logo_url?: string | null;
  sector?: string | null;
  operating_license?: CompanyComplianceFile | null;
  mtr_document?: CompanyComplianceFile | null;
  signature_authorization?: CompanyComplianceFile | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CompanyCreatePayload {
  legal_name: string;
  trade_name?: string | null;
  tax_id: string;
  email?: string | null;
  phone?: string | null;
  address?: CompanyAddress | null;
  country?: string;
  website?: string | null;
  description?: string | null;
  logo_storage_key?: string | null;
  logo_url?: string | null;
  sector?: string | null;
}

export interface CompanyUpdatePayload {
  legal_name?: string;
  trade_name?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: CompanyAddress | null;
  website?: string | null;
  description?: string | null;
  logo_storage_key?: string | null;
  logo_url?: string | null;
  sector?: string | null;
}

export interface LogoPresignResponse {
  upload_url: string;
  storage_key: string;
  public_url: string;
  expires_at: string;
}

export interface StorageUploadResponse {
  storage_key: string;
  public_url: string;
}

export interface ProfileAddress {
  postal_code?: string | null;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
}

export interface UserProfile {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  picture: string | null;
  picture_storage_key: string | null;
  cpf: string | null;
  birth_date: string | null;
  job_title: string | null;
  address: ProfileAddress | null;
  country: string;
  is_complete: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserProfileUpdatePayload {
  name?: string;
  email?: string | null;
  phone?: string | null;
  cpf?: string | null;
  birth_date?: string | null;
  job_title?: string | null;
  address?: ProfileAddress | null;
  country?: string;
  picture_storage_key?: string | null;
  picture_url?: string | null;
}

export type VisualSignatureKind = "signature" | "initials";
export type VisualSignatureSource = "manual" | "automatic";

export interface VisualSignatureFont {
  id: string;
  name: string;
}

export interface VisualSignatureInitialsOption {
  id: string;
  label: string;
  text: string;
}

export interface VisualSignature {
  id: string;
  kind: VisualSignatureKind;
  source: VisualSignatureSource;
  font_id: string | null;
  source_text: string;
  sha256: string;
  width: number;
  height: number;
  generation_version: string;
  created_at: string;
}

export interface VisualSignaturesBundle {
  signature: VisualSignature | null;
  initials: VisualSignature | null;
}

export interface VisualSignaturePreview {
  unique: boolean;
  kind: VisualSignatureKind;
  font_id: string;
  source_text: string;
  image_base64: string;
  content_type: string;
  width: number;
  height: number;
}

export interface AvatarPresignResponse {
  upload_url: string;
  storage_key: string;
  public_url: string;
  expires_at: string;
}

export type OpportunityType = "comercializacao" | "simbiose_industrial" | "compartilhamento";

export type OfferDemand = "gerador" | "receptor";

export type OpportunityPeriodicity = "continua" | "esporadica";

export type OpportunitySort =
  | "newest"
  | "oldest"
  | "price_asc"
  | "price_desc"
  | "quantity_desc";

export interface OpportunityImage {
  storage_key: string;
  url: string;
  is_primary: boolean;
  sort_order: number;
}

export interface Opportunity {
  id: string;
  company_id: string;
  company_name: string;
  owner_user_id: string;
  title: string;
  description: string;
  opportunity_type: OpportunityType;
  offer_demand: OfferDemand;
  category: string;
  technical_detail: string;
  purity_percent: number | null;
  physical_state: string;
  periodicity: OpportunityPeriodicity;
  quantity: number;
  unit: string;
  price: number | null;
  price_negotiable: boolean;
  city: string;
  state: string;
  latitude?: number | null;
  longitude?: number | null;
  images: OpportunityImage[];
  created_at: string;
  updated_at: string;
}

export interface OpportunityListParams {
  page?: number;
  page_size?: number;
  q?: string;
  opportunity_type?: OpportunityType;
  offer_demand?: OfferDemand;
  category?: string;
  state?: string;
  city?: string;
  periodicity?: OpportunityPeriodicity;
  price_min?: number;
  price_max?: number;
  quantity_min?: number;
  quantity_max?: number;
  sort?: OpportunitySort;
}

export interface OpportunityListResponse {
  items: Opportunity[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

export interface OpportunityCreatePayload {
  company_id: string;
  title: string;
  description: string;
  opportunity_type: OpportunityType;
  offer_demand: OfferDemand;
  category: string;
  technical_detail: string;
  purity_percent?: number | null;
  physical_state: string;
  periodicity: OpportunityPeriodicity;
  quantity: number;
  unit: string;
  price?: number | null;
  price_negotiable: boolean;
  city: string;
  state: string;
  latitude?: number | null;
  longitude?: number | null;
  images: OpportunityImage[];
}

export interface OpportunityUpdatePayload {
  title?: string;
  description?: string;
  opportunity_type?: OpportunityType;
  offer_demand?: OfferDemand;
  category?: string;
  technical_detail?: string;
  purity_percent?: number | null;
  physical_state?: string;
  periodicity?: OpportunityPeriodicity;
  quantity?: number;
  unit?: string;
  price?: number | null;
  price_negotiable?: boolean;
  city?: string;
  state?: string;
  latitude?: number | null;
  longitude?: number | null;
  images?: OpportunityImage[];
}

export interface OpportunityImagePresignResponse {
  upload_url: string;
  storage_key: string;
  public_url: string;
  expires_at: string;
}

export interface AdminUserListItem {
  id: string;
  firebase_uid: string;
  email: string | null;
  name: string | null;
  phone: string | null;
  role: Role;
  is_active: boolean;
  is_verified: boolean;
  email_verified: boolean;
  created_at: string;
  updated_at: string;
  last_login_at: string | null;
}

export interface AdminUserListParams {
  page?: number;
  page_size?: number;
  role?: Role;
  is_active?: boolean;
  email?: string;
}

export interface AdminUserListResponse {
  items: AdminUserListItem[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

export interface AdminUserCreatePayload {
  full_name: string;
  email: string;
  password: string;
  password_confirm?: string;
  phone?: string | null;
  role: Role;
  auto_confirm?: boolean;
}

export interface AdminUserUpdatePayload {
  name?: string;
  phone?: string | null;
  role?: Role;
  is_active?: boolean;
}

export interface AdminCompanyCreatePayload extends CompanyCreatePayload {
  owner_user_id: string;
}

export interface AdminCompanyListResponse {
  items: Company[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

export type NotificationChannel = "in_app" | "email";
export type NotificationTargetType = "all" | "users" | "groups";
export type NotificationCampaignStatus =
  | "draft"
  | "scheduled"
  | "processing"
  | "sent"
  | "failed"
  | "cancelled";

export interface NotificationGroup {
  id: string;
  name: string;
  description: string | null;
  user_ids: string[];
  created_by: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface NotificationGroupListResponse {
  items: NotificationGroup[];
  total: number;
  page: number;
  page_size: number;
}

export interface NotificationGroupCreatePayload {
  name: string;
  description?: string | null;
  user_ids: string[];
}

export interface NotificationGroupUpdatePayload {
  name?: string;
  description?: string | null;
  user_ids?: string[];
  is_active?: boolean;
}

export interface NotificationCampaignStats {
  total: number;
  delivered: number;
  failed: number;
}

export interface NotificationCampaign {
  id: string;
  title: string;
  body: string;
  channels: NotificationChannel[];
  target_type: NotificationTargetType;
  target_user_ids: string[];
  target_group_ids: string[];
  send_at: string | null;
  status: NotificationCampaignStatus;
  stats: NotificationCampaignStats;
  created_by: string;
  sent_at: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface NotificationCampaignListResponse {
  items: NotificationCampaign[];
  total: number;
  page: number;
  page_size: number;
}

export interface NotificationCampaignCreatePayload {
  title: string;
  body: string;
  channels: NotificationChannel[];
  target_type: NotificationTargetType;
  target_user_ids?: string[];
  target_group_ids?: string[];
  send_at?: string | null;
}

export interface UserNotification {
  id: string;
  title: string;
  body: string;
  read_at: string | null;
  created_at: string;
  campaign_id?: string | null;
  kind?: "general" | "support" | "agreement" | "conversation" | "compliance";
  metadata?: Record<string, string>;
}

export interface UserNotificationListResponse {
  items: UserNotification[];
  total: number;
  page: number;
  page_size: number;
}

export interface UnreadCountResponse {
  count: number;
}

export type AgreementStatus =
  | "draft"
  | "awaiting_send"
  | "awaiting_signatures"
  | "partially_signed"
  | "signed"
  | "rejected"
  | "cancelled"
  | "expired";

export type SigningMode = "unordered" | "ordered";
export type ParticipantKind = "company" | "external";
export type ParticipantRole =
  | "sign"
  | "approve"
  | "witness"
  | "acknowledge"
  | "receipt";
export type ParticipantStatus = "pending" | "viewed" | "completed" | "rejected";
export type AgreementFilter =
  | "all"
  | "signed"
  | "pending"
  | "mine"
  | "organization"
  | "company"
  | "rejected"
  | "expired";
export type AgreementSort = "newest" | "oldest" | "updated" | "title";

export interface AgreementParticipant {
  id: string;
  kind: ParticipantKind;
  user_id?: string | null;
  company_id?: string | null;
  company_name?: string | null;
  name: string;
  email: string;
  cpf?: string | null;
  job_title?: string | null;
  role: ParticipantRole;
  order_index: number;
  status: ParticipantStatus;
  completed_at?: string | null;
  rejected_at?: string | null;
  rejection_reason?: string | null;
}

export interface AgreementFile {
  storage_key: string;
  url: string;
  sha256: string;
  filename: string;
  page_count: number;
  size_bytes?: number | null;
}

export interface AgreementField {
  id: string;
  participant_id: string;
  field_type: string;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  value?: string | null;
}

export interface AgreementListItem {
  id: string;
  title: string;
  status: AgreementStatus;
  company_id: string;
  company_name: string;
  owner_user_id: string;
  signing_mode: SigningMode;
  deadline?: string | null;
  participants: AgreementParticipant[];
  signed_count: number;
  total_participants: number;
  progress_percent: number;
  verification_code: string;
  created_at: string;
  updated_at: string;
}

export interface Agreement extends AgreementListItem {
  description?: string | null;
  original_file?: AgreementFile | null;
  signed_file?: AgreementFile | null;
  audit_report_file?: AgreementFile | null;
  certificate_file?: AgreementFile | null;
  chat_audit_report_file?: AgreementFile | null;
  opportunity_audit_report_file?: AgreementFile | null;
  fields: AgreementField[];
}

export interface AgreementListResponse {
  items: AgreementListItem[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

export interface AgreementListParams {
  q?: string;
  filter?: AgreementFilter;
  sort?: AgreementSort;
  company_id?: string;
  page?: number;
  page_size?: number;
}

export interface TimelineEvent {
  id: string;
  agreement_id: string;
  event_type: string;
  actor_user_id?: string | null;
  actor_name?: string | null;
  actor_company_id?: string | null;
  actor_company_name?: string | null;
  ip?: string | null;
  user_agent?: string | null;
  metadata: Record<string, string>;
  created_at: string;
}

export interface AgreementProgress {
  total_participants: number;
  completed: number;
  pending: number;
  rejected: number;
  viewed: number;
  progress_percent: number;
  pending_participants: AgreementParticipant[];
  rejected_participants: AgreementParticipant[];
  viewed_participants: AgreementParticipant[];
  completed_participants: AgreementParticipant[];
}

export interface DownloadUrlResponse {
  url: string;
  artifact: string;
}

export type SupportTicketStatus = "open" | "in_progress" | "closed";

export type SupportTicketSource = "internal" | "external" | "contact_request" | "document_review";

export type SupportContactInterest = "dmc" | "mri";

export type SupportMessageType =
  | "user_message"
  | "admin_reply"
  | "agent_reply"
  | "internal_note"
  | "system_event";

export interface SupportTicket {
  id: string;
  source?: SupportTicketSource;
  user_id?: string | null;
  company_id?: string | null;
  visitor_email?: string | null;
  visitor_name?: string | null;
  company?: string | null;
  position?: string | null;
  phone?: string | null;
  address?: string | null;
  interest?: SupportContactInterest | null;
  ticket_number: number;
  subject: string;
  status: SupportTicketStatus;
  assigned_admin_id?: string | null;
  assigned_admin_name?: string | null;
  assigned_agent_id?: string | null;
  assigned_agent_name?: string | null;
  closed_by?: string | null;
  closed_at?: string | null;
  last_message_at?: string | null;
  last_responder_admin_id?: string | null;
  last_responder_admin_name?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupportTicketDetail extends SupportTicket {
  user_name?: string | null;
  user_email?: string | null;
  user_online?: boolean;
}

export interface SupportMessage {
  id: string;
  ticket_id: string;
  author_id: string;
  author_role: "user" | "admin" | "visitor" | "dmc_agent" | "system";
  author_name?: string | null;
  message_type: SupportMessageType;
  body: string;
  read_at?: string | null;
  created_at: string;
}

export interface SupportTicketListResponse {
  items: SupportTicket[];
  total: number;
  page: number;
  page_size: number;
}

export interface SupportMessageListResponse {
  items: SupportMessage[];
  total: number;
}

export type ConversationStatus = "open" | "closed";

export type ConversationAuthorRole = "offerer" | "interested" | "admin";

export type ConversationMessageType = "participant_message" | "internal_note";

export interface Conversation {
  id: string;
  opportunity_id: string;
  opportunity_title: string;
  offerer_company_id: string;
  offerer_company_name: string;
  offerer_user_id: string;
  interested_company_id: string;
  interested_company_name: string;
  interested_user_id: string;
  created_by_user_id: string;
  status: ConversationStatus;
  last_message_at?: string | null;
  created_at: string;
  updated_at: string;
  counterpart_company_name?: string | null;
  my_role?: "offerer" | "interested" | null;
}

export interface ConversationDetail extends Conversation {
  offerer_user_name?: string | null;
  interested_user_name?: string | null;
  offerer_online?: boolean;
  interested_online?: boolean;
}

export interface ConversationMessage {
  id: string;
  conversation_id: string;
  author_id: string;
  author_company_id?: string | null;
  author_role: ConversationAuthorRole;
  author_name?: string | null;
  message_type: ConversationMessageType;
  body: string;
  read_at?: string | null;
  created_at: string;
}

export interface ConversationListResponse {
  items: Conversation[];
  total: number;
  page: number;
  page_size: number;
}

export interface ConversationMessageListResponse {
  items: ConversationMessage[];
  total: number;
}

// ---------------------------------------------------------------------------
// Blog
// ---------------------------------------------------------------------------

export type BlogPostStatus = "draft" | "scheduled" | "published" | "disabled";

export type BlogPostSort =
  | "newest"
  | "oldest"
  | "publish_at_desc"
  | "publish_at_asc"
  | "created_at_desc"
  | "created_at_asc";

export interface BlogCoverImage {
  storage_key: string;
  public_url: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: Record<string, unknown>;
  excerpt: string | null;
  author: string | null;
  cover_image: BlogCoverImage | null;
  tags: string[];
  category: string | null;
  status: BlogPostStatus;
  publish_at: string | null;
  published_at: string | null;
  meta_title: string | null;
  meta_description: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface BlogPostListItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  author: string | null;
  cover_image: BlogCoverImage | null;
  tags: string[];
  category: string | null;
  status: BlogPostStatus;
  publish_at: string | null;
  published_at: string | null;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface BlogPostListParams {
  page?: number;
  page_size?: number;
  q?: string;
  status?: BlogPostStatus;
  sort?: BlogPostSort;
}

export interface BlogPostListResponse {
  items: BlogPostListItem[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

export interface BlogPdfImportResponse {
  content: Record<string, unknown>;
}

export interface BlogPostCreatePayload {
  title: string;
  content: Record<string, unknown>;
  excerpt?: string | null;
  author?: string | null;
  cover_image?: BlogCoverImage | null;
  tags?: string[];
  category?: string | null;
  slug?: string | null;
  publish_at?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  status?: BlogPostStatus | null;
}

export interface BlogPostUpdatePayload {
  title?: string;
  content?: Record<string, unknown>;
  excerpt?: string | null;
  author?: string | null;
  cover_image?: BlogCoverImage | null;
  tags?: string[];
  category?: string | null;
  slug?: string | null;
  publish_at?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  status?: BlogPostStatus | null;
  clear_cover_image?: boolean;
  clear_publish_at?: boolean;
}

export type ContractType = "servico" | "fornecimento" | "parceria" | "outro";

export type SectionAppliesTo =
  | ContractType
  | "oportunidades"
  | "todos";

export interface ContractSection {
  id: string;
  title: string;
  content_html: string;
  contract_type: SectionAppliesTo;
  opportunity_types: OpportunityType[];
  sort_order: number;
  created_by: string;
  is_active: boolean;
  is_company_editable: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContractSectionListResponse {
  items: ContractSection[];
  total: number;
  page: number;
  page_size: number;
}

export interface ContractSectionCreatePayload {
  title: string;
  content_html: string;
  contract_type?: SectionAppliesTo;
  opportunity_types: OpportunityType[];
  sort_order: number;
  is_active?: boolean;
  is_company_editable?: boolean;
}

export interface ContractSectionUpdatePayload {
  title?: string;
  content_html?: string;
  contract_type?: SectionAppliesTo;
  opportunity_types?: OpportunityType[];
  sort_order?: number;
  is_active?: boolean;
  is_company_editable?: boolean;
}

export interface SystemSectionInfo {
  key: string;
  title: string;
  description: string;
  sort_order: number;
  is_system?: boolean;
  can_edit?: boolean;
  can_delete?: boolean;
  can_reorder?: boolean;
  placement?: "start" | "end";
}

export interface MinutaStructureResponse {
  system_sections: SystemSectionInfo[];
  admin_sections: ContractSection[];
}

export interface ContractPreviewSection {
  title: string;
  content_html: string;
  is_system: boolean;
}

export interface ContractPreviewResponse {
  opportunity_type: OpportunityType;
  title: string;
  html: string;
  sections: ContractPreviewSection[];
}

export type ContractProposalStatus =
  | "draft"
  | "pending_approval"
  | "changes_requested"
  | "approved"
  | "rejected"
  | "sent_to_agreements";

export interface ContractProposalListItem {
  id: string;
  conversation_id: string;
  opportunity_id: string;
  title: string;
  status: ContractProposalStatus;
  contract_type: ContractType;
  opportunity_type?: string | null;
  agreement_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContractProposalListResponse {
  items: ContractProposalListItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface PartySnapshot {
  company_id: string;
  legal_name: string;
  trade_name: string | null;
  tax_id: string;
  address_line: string | null;
  city: string | null;
  state: string | null;
  email: string | null;
  phone: string | null;
  legal_representative: string | null;
}

export interface OpportunitySnapshot {
  opportunity_id: string;
  title: string;
  description: string;
  category: string;
  price: number | null;
  price_negotiable: boolean;
  periodicity: string | null;
  prazo: string | null;
  opportunity_type?: string | null;
}

export interface ProposalSection {
  id: string;
  title: string;
  content_html: string;
  sort_order: number;
  is_core: boolean;
  is_admin_managed?: boolean;
  is_editable?: boolean;
  template_id?: string | null;
}

export interface ProposalPdfFile {
  storage_key: string;
  url: string;
  sha256: string;
  filename: string;
  page_count: number;
  size_bytes: number | null;
}

export interface ContractProposal {
  id: string;
  conversation_id: string;
  opportunity_id: string;
  offerer_company_id: string;
  interested_company_id: string;
  offerer_user_id: string;
  interested_user_id: string;
  created_by_user_id: string;
  title: string;
  contract_type: ContractType;
  status: ContractProposalStatus;
  contractor: PartySnapshot;
  contracted: PartySnapshot;
  opportunity: OpportunitySnapshot;
  sections: ProposalSection[];
  foro_city?: string | null;
  foro_state?: string | null;
  foro_fill_mode?: ForoFillMode;
  pdf_file: ProposalPdfFile | null;
  agreement_id: string | null;
  change_request_message: string | null;
  rejection_reason: string | null;
  my_role: "offerer" | "interested" | null;
  created_at: string;
  updated_at: string;
}

export type BillingPlanCycle = "MONTHLY" | "YEARLY";
export type BillingType = "PIX" | "BOLETO" | "CREDIT_CARD";
export type CouponDiscountType = "PERCENTAGE" | "FIXED";
export type FineType = "PERCENTAGE" | "FIXED";
export type SubscriptionStatus =
  | "pending"
  | "trialing"
  | "active"
  | "past_due"
  | "cancelled"
  | "expired";
export type InvoiceStatus =
  | "pending"
  | "confirmed"
  | "received"
  | "overdue"
  | "refunded"
  | "deleted"
  | "other";

export interface BillingPlan {
  id: string;
  name: string;
  description: string | null;
  features: string[];
  price: number;
  cycle: BillingPlanCycle;
  is_active: boolean;
  sort_order: number;
  trial_days: number | null;
  created_at: string;
  updated_at: string;
}

export interface BillingPlanListResponse {
  items: BillingPlan[];
  total: number;
  page: number;
  page_size: number;
}

export interface BillingPlanCreatePayload {
  name: string;
  description?: string | null;
  features?: string[];
  price: number;
  cycle: BillingPlanCycle;
  is_active?: boolean;
  sort_order?: number;
  trial_days?: number | null;
}

export interface BillingPlanUpdatePayload {
  name?: string;
  description?: string | null;
  features?: string[];
  price?: number;
  cycle?: BillingPlanCycle;
  is_active?: boolean;
  sort_order?: number;
  trial_days?: number | null;
}

export interface BillingSettings {
  id: string;
  trial_enabled: boolean;
  default_trial_days: number;
  allowed_billing_types: BillingType[];
  fine_value: number;
  fine_type: FineType;
  interest_value: number;
  grace_period_days: number;
  updated_at: string;
}

export interface PlatformSettings {
  id: string;
  require_signature_authorization: boolean;
  foro_fill_mode: ForoFillMode;
  foro_city: string | null;
  foro_state: string | null;
  updated_at: string;
}

export type ForoFillMode = "admin" | "company";

export interface BillingCoupon {
  id: string;
  code: string;
  discount_type: CouponDiscountType;
  discount_value: number;
  valid_from: string | null;
  valid_until: string | null;
  max_uses: number | null;
  used_count: number;
  applicable_plan_ids: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BillingCouponListResponse {
  items: BillingCoupon[];
  total: number;
  page: number;
  page_size: number;
}

export interface BillingCouponCreatePayload {
  code: string;
  discount_type: CouponDiscountType;
  discount_value: number;
  valid_from?: string | null;
  valid_until?: string | null;
  max_uses?: number | null;
  applicable_plan_ids?: string[];
  is_active?: boolean;
}

export interface AdminSubscriptionListItem {
  id: string;
  company_id: string;
  company_name: string | null;
  user_id: string;
  user_name: string | null;
  user_email: string | null;
  plan_id: string;
  plan_name: string | null;
  status: SubscriptionStatus;
  billing_type: BillingType;
  price: number;
  cycle: BillingPlanCycle;
  coupon_code: string | null;
  trial_ends_at: string | null;
  current_period_end: string | null;
  cancelled_at: string | null;
  created_at: string;
}

export interface AdminSubscriptionListResponse {
  items: AdminSubscriptionListItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface AdminPendingUserItem {
  user_id: string;
  user_name: string | null;
  user_email: string | null;
  company_id: string | null;
  company_name: string | null;
  created_at: string | null;
}

export interface AdminPendingUserListResponse {
  items: AdminPendingUserItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface AdminAccessGrant {
  id: string;
  company_id: string;
  company_name: string | null;
  user_id: string;
  user_name: string | null;
  user_email: string | null;
  expires_at: string;
  reason: string | null;
  granted_by_user_id: string;
  granted_by_name: string | null;
  revoked_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminAccessGrantListResponse {
  items: AdminAccessGrant[];
  total: number;
  page: number;
  page_size: number;
}

export interface AdminAccessGrantCreatePayload {
  user_id?: string;
  company_id?: string;
  expires_at: string;
  reason?: string;
}

export interface AdminAccessGrantTarget {
  user_id: string;
  user_name: string | null;
  user_email: string | null;
  user_phone: string | null;
  company_id: string;
  company_name: string | null;
}

export interface AdminAccessGrantTargetListResponse {
  items: AdminAccessGrantTarget[];
}

export interface BillingInvoice {
  id: string;
  subscription_id: string;
  value: number;
  due_date: string | null;
  status: InvoiceStatus;
  asaas_status: string | null;
  billing_type: string | null;
  invoice_url: string | null;
  bank_slip_url: string | null;
  pix_qr_code: string | null;
  pix_copy_paste: string | null;
  paid_at: string | null;
  created_at: string;
}

export interface BillingInvoiceListResponse {
  items: BillingInvoice[];
  total: number;
  page: number;
  page_size: number;
}
