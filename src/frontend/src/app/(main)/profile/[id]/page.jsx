"use client";
import { useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  LayoutGrid,
  Bookmark,
  Heart,
  Settings,
  Share2,
  PlayCircle,
  ArrowLeft,
} from "lucide-react";
import VideoCard from "../../../../components/video/VideoCard";

const buildMockVideos = (profileId) => {
  const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(profileId)}`;
  return [
    {
      id: 1,
      title: "Meerkat vibes",
      views: 140,
      videoUrl: "https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill/v1652433066/samples/cld-sample-video.mp4",
      imageUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80",
      username: profileId,
      caption: "Meerkat đang nhìn gì thế?",
      music: "Calm beat",
      likes: 1200,
      comments: 220,
      saves: 80,
      shares: 40,
      avatarUrl: avatar,
      isLiked: false,
      isFollowing: true,
    },
    {
      id: 2,
      title: "Sóng biển",
      views: 30,
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
      imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
      username: profileId,
      caption: "Sóng chiều hiền hòa",
      music: "Ocean sounds",
      likes: 3200,
      comments: 640,
      saves: 140,
      shares: 90,
      avatarUrl: avatar,
      isLiked: true,
      isFollowing: true,
    },
    {
      id: 3,
      title: "Abstract wave",
      views: 520,
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      imageUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80",
      username: profileId,
      caption: "Chuyển động 3D mượt",
      music: "Chill synth",
      likes: 4200,
      comments: 900,
      saves: 240,
      shares: 180,
      avatarUrl: avatar,
      isLiked: false,
      isFollowing: true,
    },
    {
      id: 4,
      title: "Abstract wave",
      views: 520,
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      imageUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80",
      username: profileId,
      caption: "Chuyển động 3D mượt",
      music: "Chill synth",
      likes: 4200,
      comments: 900,
      saves: 240,
      shares: 180,
      avatarUrl: avatar,
      isLiked: false,
      isFollowing: true,
    },
    {
      id: 5,
      title: "Sóng biển",
      views: 30,
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
      imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
      username: profileId,
      caption: "Sóng chiều hiền hòa",
      music: "Ocean sounds",
      likes: 3200,
      comments: 640,
      saves: 140,
      shares: 90,
      avatarUrl: avatar,
      isLiked: true,
      isFollowing: true,
    },
    {
      id: 6,
      title: "Sóng biển",
      views: 30,
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
      imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
      username: profileId,
      caption: "Sóng chiều hiền hòa",
      music: "Ocean sounds",
      likes: 3200,
      comments: 640,
      saves: 140,
      shares: 90,
      avatarUrl: avatar,
      isLiked: true,
      isFollowing: true,
    },
  ];
};

const tabs = [
  { key: "videos", label: "Video", icon: LayoutGrid },
  { key: "favorites", label: "Yêu thích", icon: Bookmark },
  { key: "liked", label: "Đã thích", icon: Heart },
];

export default function ProfilePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const [activeTab, setActiveTab] = useState("videos");
  const [sortKey, setSortKey] = useState("trending");
  const DEFAULT_PROFILE_ID = "concudautrencanhcay";
  const profileId = Array.isArray(params?.id)
    ? params?.id[0]
    : params?.id || DEFAULT_PROFILE_ID;

  const viewMode = searchParams.get("view"); // "feed" khi mở như home feed
  const feedType = searchParams.get("type") || activeTab;

  const preparedVideos = useMemo(() => buildMockVideos(profileId), [profileId]);
  const preparedLiked = useMemo(() => buildMockVideos(`${profileId}-liked`).reverse(), [profileId]);

  const videoList = useMemo(() => {
    if (feedType === "videos") return preparedVideos;
    return preparedLiked;
  }, [feedType, preparedLiked, preparedVideos]);

  const handleVideoClick = (index, type) => {
    router.push(`/profile/${profileId}?view=feed&type=${type}&index=${index}`);
  };

  if (viewMode === "feed") {
    const labelByType = {
      videos: "Video đã đăng",
      favorites: "Video yêu thích",
      liked: "Video đã thích",
    };
    const label = labelByType[feedType] || "Video";

    return (
      <div className="w-full flex flex-col items-center">
        <div className="w-full max-w-5xl sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-gray-100 px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => router.push(`/profile/${profileId}`)}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft size={22} />
          </button>
          <p className="text-sm text-gray-600">
            Đang xem {label} của{" "}
            <span className="font-semibold text-gray-900">{profileId}</span>
          </p>
        </div>

        <div className="w-full flex flex-col items-center">
          {videoList.map((video) => (
            <VideoCard
              key={video.id}
              data={video}
              isCommentOpen={false}
              setIsCommentOpen={() => {}}
              isGlobalMuted={true}
              setIsGlobalMuted={() => {}}
              isLoggedIn={true}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-6xl px-4 sm:px-8 py-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10">
          <div className="flex justify-center lg:justify-start">
            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg">
              <img
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(profileId)}`}
                alt="avatar"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="flex flex-col items-center text-center gap-3 lg:items-start lg:text-left lg:pt-2">
            <div className="flex items-center gap-2 text-xl font-bold">
              {profileId} <span className="text-gray-500 font-medium">Cúc cu</span>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-4 py-2 bg-[#f36a7b] text-white rounded-md text-sm font-semibold hover:bg-[#FE2C55] transition-colors">
                Sửa hồ sơ
              </button>
              <button className="p-2 rounded-md bg-gray-100 hover:bg-gray-200 transition-colors">
                <Settings size={18} />
              </button>
              <button className="p-2 rounded-md bg-gray-100 hover:bg-gray-200 transition-colors">
                <Share2 size={18} />
              </button>
            </div>
            <div className="flex items-center gap-6 text-sm lg:justify-start">
              <div className="flex flex-col items-center lg:items-start">
                <span className="font-semibold">2</span>
                <span className="text-gray-500">Đã follow</span>
              </div>
              <div className="flex flex-col items-center lg:items-start">
                <span className="font-semibold">0</span>
                <span className="text-gray-500">Follower</span>
              </div>
              <div className="flex flex-col items-center lg:items-start">
                <span className="font-semibold">0</span>
                <span className="text-gray-500">Lượt thích</span>
              </div>
            </div>
            <p className="text-gray-500 text-sm">Chưa có tiểu sử.</p>
          </div>
        </div>

        <div className="mt-10 border-b border-gray-200">
          <div className="flex flex-col items-center gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center justify-center gap-8 lg:justify-start">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`flex items-center gap-2 pb-3 px-2 text-base font-semibold transition-colors ${
                      active ? "text-gray-900 border-b-2 border-gray-900" : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    <Icon size={18} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 justify-center lg:justify-end pb-3">
              {[
                { key: "new", label: "Mới nhất" },
                { key: "trending", label: "Thịnh hành" },
                { key: "old", label: "Cũ nhất" },
              ].map((item) => (
                <button
                  key={item.key}
                  onClick={() => setSortKey(item.key)}
                  className={`px-4 py-2 rounded-md border text-sm font-semibold transition-colors ${
                    sortKey === item.key
                      ? "bg-gray-800 text-white border-gray-800"
                      : "bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200 hover:text-gray-900"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {(activeTab === "videos" ? preparedVideos : preparedLiked).map((video, idx) => (
            <div
              key={video.id}
              className="relative rounded-lg overflow-hidden bg-gray-100 cursor-pointer group"
              onClick={() => handleVideoClick(idx, activeTab)}
            >
              <img src={video.imageUrl} alt={video.title} className="w-full h-56 object-cover" />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
              <div className="absolute bottom-2 left-2 flex items-center gap-2 text-white drop-shadow">
                <PlayCircle size={18} />
                <span className="text-sm font-semibold">{video.views}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
