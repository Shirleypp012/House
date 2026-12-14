export type XiamenDistrict =
  | '思明区'
  | '湖里区'
  | '集美区'
  | '海沧区'
  | '同安区'
  | '翔安区';

export type DistrictFilter = '全部' | XiamenDistrict;

export type RentType = '整租' | '合租' | '转租' | '求租';

export type MainTab = 'home' | 'groups' | 'publish' | 'messages' | 'profile';

export type ProfileSubView =
  | 'menu'
  | 'my-posts'
  | 'drafts'
  | 'favorites'
  | 'mentions'
  | 'support';

export interface DistrictMeta {
  id: XiamenDistrict;
  name: string;
  zone: '岛内' | '岛外';
  note?: string;
  fullLabel: string;
  landmarks: string[];
}

export interface ListingMedia {
  id: string;
  type: 'image' | 'video';
  url: string;
  name?: string;
}

export interface ListingComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export type PinScope = 'site' | 'board';

export interface RentalListing {
  id: string;
  title: string;
  content: string;
  district: XiamenDistrict;
  location: string;
  price?: number;
  rentType: RentType;
  phone: string;
  wechat: string;
  media: ListingMedia[];
  createdAt: string;
  timestamp: number;
  authorName: string;
  authorId: string;
  isOwn?: boolean;
  isPinned?: boolean;
  pinScope?: PinScope;
  pinDays?: number;
  views: number;
  likesCount: number;
  favoritesCount: number;
  comments: ListingComment[];
  aspectHint?: 'tall' | 'wide';
}

export interface DraftListing {
  id: string;
  title: string;
  content: string;
  district: XiamenDistrict;
  location: string;
  price: string;
  rentType: RentType;
  phone: string;
  wechat: string;
  sameAsPhone: boolean;
  media: ListingMedia[];
  pinEnabled?: boolean;
  pinScope?: PinScope;
  pinDays?: number;
  savedAt: string;
}

export interface GroupMessage {
  id: string;
  senderName: string;
  senderId: string;
  isOwn?: boolean;
  text: string;
  createdAt: string;
  attachedListingId?: string;
  attachedListingTitle?: string;
  attachedListingPrice?: number;
}

export interface RentalGroup {
  id: string;
  name: string;
  district: XiamenDistrict;
  zone: '岛内' | '岛外';
  memberCount: number;
  description: string;
  joined: boolean;
  messages: GroupMessage[];
}

export interface PrivateMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
  listingRefTitle?: string;
}

export interface PrivateConversation {
  id: string;
  peerId: string;
  peerName: string;
  district: XiamenDistrict;
  listingId?: string;
  listingTitle?: string;
  unreadCount: number;
  updatedAt: string;
  messages: PrivateMessage[];
}

export interface MentionItem {
  id: string;
  fromUser: string;
  source: string;
  snippet: string;
  createdAt: string;
  listingId?: string;
  groupId?: string;
  read: boolean;
}

export interface QuotaState {
  totalFreeRemaining: number;
  dailyFreeDate: string;
  dailyFreeRemaining: number;
  paidPostsCount: number;
}
