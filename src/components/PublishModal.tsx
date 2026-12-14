import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  AlertTriangle,
  ImagePlus,
  Video,
  MapPin,
  Save,
  Trash2,
  FileText,
  CheckCircle2,
  Navigation,
  Check,
} from 'lucide-react';
import {
  DraftListing,
  ListingMedia,
  PinScope,
  QuotaState,
  RentType,
  XiamenDistrict,
} from '../types';
import { XIAMEN_DISTRICTS } from '../data/xiamenData';

interface PinPackage {
  days: 0 | 1 | 5 | 11;
  label: string;
  price: number;
}

const PIN_PACKAGES: PinPackage[] = [
  { days: 0, label: '不置顶', price: 0 },
  { days: 1, label: '置顶1天', price: 10 },
  { days: 5, label: '置顶5天', price: 40 },
  { days: 11, label: '置顶11天', price: 80 },
];

interface PublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  quota: QuotaState;
  drafts: DraftListing[];
  initialDraft?: DraftListing | null;
  onPublish: (payload: {
    title: string;
    content: string;
    district: XiamenDistrict;
    location: string;
    price?: number;
    rentType: RentType;
    phone: string;
    wechat: string;
    media: ListingMedia[];
    draftIdToDelete?: string;
    isPaidExtra: boolean;
    pinDays: number;
    pinScope: PinScope;
    pinCost: number;
  }) => void;
  onSaveDraft: (draft: DraftListing) => void;
  onDeleteDraft: (draftId: string) => void;
}

export const PublishModal: React.FC<PublishModalProps> = ({
  isOpen,
  onClose,
  quota,
  drafts,
  initialDraft,
  onPublish,
  onSaveDraft,
  onDeleteDraft,
}) => {
  const [editingDraftId, setEditingDraftId] = useState<string | undefined>(
    undefined
  );
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [phone, setPhone] = useState('');
  const [wechat, setWechat] = useState('');
  const [sameAsPhone, setSameAsPhone] = useState(true);
  const [media, setMedia] = useState<ListingMedia[]>([]);
  const [district, setDistrict] = useState<XiamenDistrict>('思明区');
  const [location, setLocation] = useState('');
  const [rentType, setRentType] = useState<RentType>('整租');
  const [price, setPrice] = useState('');

  // 购买置顶状态
  const [pinEnabled, setPinEnabled] = useState(false);
  const [pinScope, setPinScope] = useState<PinScope>('site');
  const [pinDays, setPinDays] = useState<0 | 1 | 5 | 11>(1);

  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [showDraftDrawer, setShowDraftDrawer] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);
  const [confirmPaidStep, setConfirmPaidStep] = useState(false);
  const [locating, setLocating] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && initialDraft) {
      setEditingDraftId(initialDraft.id);
      setTitle(initialDraft.title);
      setContent(initialDraft.content);
      setDistrict(initialDraft.district);
      setLocation(initialDraft.location);
      setPrice(initialDraft.price);
      setRentType(initialDraft.rentType);
      setPhone(initialDraft.phone);
      setWechat(initialDraft.wechat);
      setSameAsPhone(initialDraft.sameAsPhone);
      setMedia(initialDraft.media);
      setPinEnabled(Boolean(initialDraft.pinEnabled));
      setPinScope(initialDraft.pinScope ?? 'site');
      const d = initialDraft.pinDays;
      setPinDays(d === 0 || d === 1 || d === 5 || d === 11 ? d : 1);
      setFormError(null);
      setConfirmPaidStep(false);
    } else if (isOpen && !initialDraft) {
      setFormError(null);
      setConfirmPaidStep(false);
    }
  }, [isOpen, initialDraft]);

  useEffect(() => {
    if (sameAsPhone) {
      setWechat(phone);
    }
  }, [phone, sameAsPhone]);

  if (!isOpen) return null;

  const canUseFreeQuota =
    quota.totalFreeRemaining > 0 && quota.dailyFreeRemaining > 0;

  const selectedPinPkg =
    PIN_PACKAGES.find((p) => p.days === pinDays) ?? PIN_PACKAGES[0];
  const effectivePinDays = pinEnabled ? selectedPinPkg.days : 0;
  const effectivePinCost = pinEnabled ? selectedPinPkg.price : 0;
  const basePostCost = canUseFreeQuota ? 0 : 5;
  const totalPublishCost = basePostCost + effectivePinCost;

  const selectedDistrictMeta = XIAMEN_DISTRICTS.find((d) => d.id === district);

  const readFilesAsMedia = (files: FileList | null, type: 'image' | 'video') => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setMedia((prev) => [
            ...prev,
            {
              id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              type,
              url: reader.result as string,
              name: file.name,
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveMedia = (id: string) => {
    setMedia((prev) => prev.filter((m) => m.id !== id));
  };

  const handleStartLocate = () => {
    setLocating(true);
    setShowLocationPicker(true);
    setTimeout(() => {
      setLocating(false);
      if (!location && selectedDistrictMeta?.landmarks[0]) {
        setLocation(selectedDistrictMeta.landmarks[0]);
      }
    }, 350);
  };

  const handleSaveDraftClick = () => {
    if (!title.trim() && !content.trim() && media.length === 0) {
      setFormError('请至少填写标题、正文或上传图片后再存草稿');
      return;
    }
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const savedAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    const draft: DraftListing = {
      id: editingDraftId || `draft-${Date.now()}`,
      title: title.trim() || '未命名房源草稿',
      content,
      district,
      location,
      price,
      rentType,
      phone,
      wechat: sameAsPhone ? phone : wechat,
      sameAsPhone,
      media,
      pinEnabled,
      pinScope,
      pinDays,
      savedAt,
    };

    onSaveDraft(draft);
    setEditingDraftId(draft.id);
    setFormError(null);
    setDraftNotice('已保存到草稿箱，可随时在“草稿”或“我的帖子”中继续编辑');
    setTimeout(() => setDraftNotice(null), 2600);
  };

  const loadDraftIntoForm = (d: DraftListing) => {
    setEditingDraftId(d.id);
    setTitle(d.title);
    setContent(d.content);
    setDistrict(d.district);
    setLocation(d.location);
    setPrice(d.price);
    setRentType(d.rentType);
    setPhone(d.phone);
    setWechat(d.wechat);
    setSameAsPhone(d.sameAsPhone);
    setMedia(d.media);
    setPinEnabled(Boolean(d.pinEnabled));
    setPinScope(d.pinScope ?? 'site');
    const savedDays = d.pinDays;
    setPinDays(
      savedDays === 0 || savedDays === 1 || savedDays === 5 || savedDays === 11
        ? savedDays
        : 1
    );
    setShowDraftDrawer(false);
    setFormError(null);
  };

  const resetForm = () => {
    setEditingDraftId(undefined);
    setTitle('');
    setContent('');
    setPhone('');
    setWechat('');
    setSameAsPhone(true);
    setMedia([]);
    setDistrict('思明区');
    setLocation('');
    setPrice('');
    setRentType('整租');
    setPinEnabled(false);
    setPinScope('site');
    setPinDays(1);
    setFormError(null);
    setConfirmPaidStep(false);
  };

  const handlePublishSubmit = (skipPaidCheck = false) => {
    if (!title.trim()) {
      setFormError('请填写房源标题');
      return;
    }
    if (!content.trim()) {
      setFormError('请填写房源正文详情');
      return;
    }
    if (!phone.trim()) {
      setFormError('请填写联系电话');
      return;
    }

    if (totalPublishCost > 0 && !skipPaidCheck) {
      setConfirmPaidStep(true);
      setFormError(null);
      return;
    }

    const numericPrice = price.trim() ? Number(price.trim()) : undefined;

    onPublish({
      title: title.trim(),
      content: content.trim(),
      district,
      location: location.trim() || (selectedDistrictMeta?.landmarks[0] ?? ''),
      price:
        numericPrice && !Number.isNaN(numericPrice) && numericPrice > 0
          ? numericPrice
          : undefined,
      rentType,
      phone: phone.trim(),
      wechat: (sameAsPhone ? phone : wechat).trim(),
      media,
      draftIdToDelete: editingDraftId,
      isPaidExtra: !canUseFreeQuota,
      pinDays: effectivePinDays,
      pinScope,
      pinCost: effectivePinCost,
    });

    resetForm();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="发布厦门租房帖子"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-2xl h-[94vh] md:h-auto md:max-h-[90vh] bg-white rounded-t-3xl md:rounded-2xl flex flex-col overflow-hidden shadow-2xl"
      >
        {/* 顶部栏 */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200/80 shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-slate-900">发布租房帖子</h2>
            {drafts.length > 0 && (
              <button
                type="button"
                onClick={() => setShowDraftDrawer((v) => !v)}
                className="h-8 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 flex items-center gap-1"
              >
                <FileText className="w-3.5 h-3.5 text-teal-700" />
                <span>草稿箱 ({drafts.length})</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭发布界面"
            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 草稿选择抽屉 */}
        {showDraftDrawer && drafts.length > 0 && (
          <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 space-y-2 max-h-52 overflow-y-auto shrink-0">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>选择已保存的草稿继续编辑</span>
              <button
                type="button"
                onClick={() => setShowDraftDrawer(false)}
                className="text-teal-700 font-medium"
              >
                收起
              </button>
            </div>
            {drafts.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-2 border border-slate-200/80"
              >
                <button
                  type="button"
                  onClick={() => loadDraftIntoForm(d)}
                  className="flex-1 text-left min-w-0"
                >
                  <div className="text-sm font-medium text-slate-900 truncate">
                    {d.title}
                  </div>
                  <div className="text-[11px] text-slate-400 tabular-nums">
                    {d.district} · 保存于 {d.savedAt}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteDraft(d.id)}
                  aria-label="删除草稿"
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* 滚动表单内容 */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {draftNotice && (
            <div className="flex items-center gap-2 rounded-xl bg-teal-50 border border-teal-200 px-3.5 py-2.5 text-sm text-teal-800">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{draftNotice}</span>
            </div>
          )}

          {formError && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* 1. 标题 */}
          <div className="space-y-1.5">
            <label
              htmlFor="post-title"
              className="block text-sm font-semibold text-slate-800"
            >
              标题 <span className="text-rose-600">*</span>
            </label>
            <input
              id="post-title"
              type="text"
              maxLength={60}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：思明区曾厝垵精装一室一厅，房东直租采光好"
              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 focus:border-teal-600 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          {/* 2. 正文 + 免费额度提示 + 严正警告 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="post-content"
                className="block text-sm font-semibold text-slate-800"
              >
                正文 <span className="text-rose-600">*</span>
              </label>
              <span className="text-xs text-slate-500 tabular-nums">
                今日免费剩余 {quota.dailyFreeRemaining}/1 · 总免费额度{' '}
                {quota.totalFreeRemaining}/10
              </span>
            </div>

            <textarea
              id="post-content"
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="请详细描述房屋户型、朝向、家电配置、水电收费标准及周边交通情况..."
              className="w-full p-3.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 focus:border-teal-600 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none leading-relaxed resize-none"
            />

            {/* 额度规则说明 */}
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed">
              <span className="font-semibold text-teal-800">发布额度说明：</span>
              每天可免费发1帖，共10条免费额度，超出部分5元/条。
              {!canUseFreeQuota && (
                <span className="ml-1.5 font-semibold text-amber-700">
                  （当前免费额度已用完，本帖需支付 ¥5.00）
                </span>
              )}
            </div>

            {/* 警告字体显示 */}
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-rose-700"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <p className="text-xs sm:text-[13px] font-bold leading-snug">
                严谨发布虚假房源，冒充房东/转租，推A看B，违者拉黑。
              </p>
            </div>
          </div>

          {/* 3. 类型与月租 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="block text-sm font-semibold text-slate-800">
                租赁方式
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {(['整租', '合租', '转租', '求租'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setRentType(t)}
                    className={`h-10 rounded-lg text-xs font-medium transition-colors ${
                      rentType === t
                        ? 'bg-teal-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="post-price"
                className="block text-sm font-semibold text-slate-800"
              >
                月租金（元/月，选填）
              </label>
              <input
                id="post-price"
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="例如：2800"
                className="w-full h-10 px-3.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 focus:border-teal-600 text-sm text-slate-900 tabular-nums focus:outline-none"
              />
            </div>
          </div>

          {/* 4. 电话、微信（勾选同手机号） */}
          <div className="space-y-3 pt-1 border-t border-slate-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="post-phone"
                  className="block text-sm font-semibold text-slate-800"
                >
                  电话 <span className="text-rose-600">*</span>
                </label>
                <input
                  id="post-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="请输入11位手机号"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 focus:border-teal-600 text-sm text-slate-900 tabular-nums focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="post-wechat"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    微信
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer select-none min-h-[28px]">
                    <input
                      type="checkbox"
                      checked={sameAsPhone}
                      onChange={(e) => setSameAsPhone(e.target.checked)}
                      className="w-4 h-4 accent-teal-700 rounded"
                    />
                    <span>同手机号</span>
                  </label>
                </div>
                <input
                  id="post-wechat"
                  type="text"
                  value={sameAsPhone ? phone : wechat}
                  disabled={sameAsPhone}
                  onChange={(e) => setWechat(e.target.value)}
                  placeholder={sameAsPhone ? '已同步上方手机号' : '请输入微信号'}
                  className={`w-full h-11 px-3.5 rounded-xl border text-sm focus:outline-none ${
                    sameAsPhone
                      ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                      : 'bg-slate-50 focus:bg-white border-slate-200 focus:border-teal-600 text-slate-900'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* 5. 图片、视频上传 */}
          <div className="space-y-2.5 pt-1 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-800">
                图片 / 视频上传
              </span>
              <span className="text-xs text-slate-400">
                支持房源实拍图与看房短视频
              </span>
            </div>

            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                readFilesAsMedia(e.target.files, 'image');
                e.target.value = '';
              }}
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              multiple
              className="hidden"
              onChange={(e) => {
                readFilesAsMedia(e.target.files, 'video');
                e.target.value = '';
              }}
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {media.map((item) => (
                <div
                  key={item.id}
                  className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-200"
                >
                  {item.type === 'image' ? (
                    <img
                      src={item.url}
                      alt={item.name || '房源照片'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video
                      src={item.url}
                      className="w-full h-full object-cover bg-slate-900"
                      muted
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveMedia(item.id)}
                    aria-label="移除媒体"
                    className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/55 text-white text-[10px]">
                    {item.type === 'video' ? '视频' : '图片'}
                  </span>
                </div>
              ))}

              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="aspect-square rounded-xl border border-dashed border-slate-300 hover:border-teal-600 bg-slate-50 hover:bg-teal-50/40 flex flex-col items-center justify-center gap-1.5 text-slate-600 transition-colors"
              >
                <ImagePlus className="w-6 h-6 text-teal-700" />
                <span className="text-xs font-medium">上传图片</span>
              </button>

              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="aspect-square rounded-xl border border-dashed border-slate-300 hover:border-teal-600 bg-slate-50 hover:bg-teal-50/40 flex flex-col items-center justify-center gap-1.5 text-slate-600 transition-colors"
              >
                <Video className="w-6 h-6 text-teal-700" />
                <span className="text-xs font-medium">上传视频</span>
              </button>
            </div>
          </div>

          {/* 6. 选择厦门区域 */}
          <div className="space-y-2 pt-1 border-t border-slate-100">
            <span className="block text-sm font-semibold text-slate-800">
              选择所在区域 <span className="text-rose-600">*</span>
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {XIAMEN_DISTRICTS.map((d) => {
                const active = district === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDistrict(d.id)}
                    className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-sm transition-colors flex items-center justify-between ${
                      active
                        ? 'bg-teal-50 border-teal-600 text-teal-900 font-semibold'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{d.fullLabel}</span>
                    {active && (
                      <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 7. 点击开始位置 */}
          <div className="space-y-2 pt-1 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-800">
                房源位置
              </span>
              <button
                type="button"
                onClick={handleStartLocate}
                className="h-9 px-3 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>{locating ? '定位中...' : '点击开始位置'}</span>
              </button>
            </div>

            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                onFocus={() => setShowLocationPicker(true)}
                placeholder={`点击右侧"点击开始位置"或输入${district}具体小区/地铁口`}
                className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 focus:border-teal-600 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            {showLocationPicker && selectedDistrictMeta && (
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{district}热门位置快捷点选</span>
                  <button
                    type="button"
                    onClick={() => setShowLocationPicker(false)}
                    className="text-slate-500 hover:text-slate-800"
                  >
                    收起
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedDistrictMeta.landmarks.map((lm) => (
                    <button
                      key={lm}
                      type="button"
                      onClick={() => {
                        setLocation(lm);
                        setShowLocationPicker(false);
                      }}
                      className={`h-8 px-2.5 rounded-lg text-xs transition-colors ${
                        location === lm
                          ? 'bg-teal-700 text-white font-medium'
                          : 'bg-white border border-slate-200 text-slate-700 hover:border-teal-600'
                      }`}
                    >
                      {lm}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 8. 购买置顶功能区（参照附件图） */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm">
                <span className="font-bold text-slate-900">购买置顶</span>
                <span className="ml-2 font-semibold text-rose-600">
                  发帖置顶获取更多流量曝光
                </span>
              </div>

              {/* 开关按钮 */}
              <button
                type="button"
                role="switch"
                aria-checked={pinEnabled}
                aria-label="开启购买置顶"
                onClick={() => setPinEnabled((v) => !v)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  pinEnabled ? 'bg-[#34C759]' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition duration-200 ${
                    pinEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {pinEnabled && (
              <div className="space-y-3">
                {/* 置顶类型选择 */}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-700 font-medium">置顶类型</span>
                  <div className="flex items-center gap-5">
                    <button
                      type="button"
                      onClick={() => setPinScope('site')}
                      className="flex items-center gap-1.5 min-h-[36px] text-sm text-slate-800"
                    >
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                          pinScope === 'site'
                            ? 'bg-[#1677FF] border-[#1677FF] text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {pinScope === 'site' && (
                          <Check className="w-3 h-3" strokeWidth={3} />
                        )}
                      </span>
                      <span>全站置顶</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPinScope('board')}
                      className="flex items-center gap-1.5 min-h-[36px] text-sm text-slate-800"
                    >
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                          pinScope === 'board'
                            ? 'bg-[#1677FF] border-[#1677FF] text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {pinScope === 'board' && (
                          <Check className="w-3 h-3" strokeWidth={3} />
                        )}
                      </span>
                      <span>版块置顶</span>
                    </button>
                  </div>
                </div>

                {/* 置顶天数与价格卡片 */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {PIN_PACKAGES.map((pkg) => {
                    const active = pinDays === pkg.days;
                    return (
                      <button
                        key={pkg.days}
                        type="button"
                        onClick={() => setPinDays(pkg.days)}
                        className={`rounded-xl border px-3 py-3 text-center transition-colors ${
                          active
                            ? 'border-[#1677FF] bg-[#EFF6FF]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="text-sm font-medium text-slate-800">
                          {pkg.label}
                        </div>
                        <div className="mt-1 text-lg font-bold text-[#1677FF] tabular-nums">
                          ¥{pkg.price}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 付费确认提示（包含超出免费额度 ¥5 与 置顶费用） */}
          {confirmPaidStep && totalPublishCost > 0 && (
            <div className="rounded-xl bg-amber-50 border border-amber-300 p-4 space-y-3">
              <div className="text-sm font-bold text-amber-900">
                确认支付发帖费用：¥{totalPublishCost}.00
              </div>
              <div className="text-xs text-amber-800 leading-relaxed space-y-1">
                {basePostCost > 0 && (
                  <p>· 超出免费发帖额度（5元/条）：¥{basePostCost}.00</p>
                )}
                {effectivePinCost > 0 && (
                  <p>
                    · {pinScope === 'site' ? '全站置顶' : '版块置顶'}（
                    {effectivePinDays}天）：¥{effectivePinCost}.00
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handlePublishSubmit(true)}
                  className="h-10 px-4 rounded-lg bg-[#1677FF] hover:bg-blue-700 text-white text-xs font-semibold tabular-nums"
                >
                  确认支付 ¥{totalPublishCost}.00 并发布
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmPaidStep(false)}
                  className="h-10 px-4 rounded-lg bg-white border border-amber-300 text-amber-900 text-xs font-medium"
                >
                  取消
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 底部按钮：存草稿 + 立即发布 */}
        <div className="p-3.5 border-t border-slate-200 bg-white flex items-center gap-3 shrink-0 pb-safe">
          <button
            type="button"
            onClick={handleSaveDraftClick}
            className="h-12 px-4 sm:px-5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-medium flex items-center justify-center gap-1.5 shrink-0 transition-colors"
          >
            <Save className="w-4 h-4 text-slate-600" />
            <span>存草稿</span>
          </button>

          <button
            type="button"
            onClick={() => handlePublishSubmit(false)}
            className="flex-1 h-12 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold flex items-center justify-center transition-colors tabular-nums"
          >
            {totalPublishCost === 0
              ? '免费发布房源'
              : `支付 ¥${totalPublishCost} 并发布`}
          </button>
        </div>
      </div>
    </div>
  );
};
