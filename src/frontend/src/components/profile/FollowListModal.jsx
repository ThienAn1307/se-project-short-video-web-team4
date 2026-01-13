"use client";
import { useEffect, useState } from "react";
import { X, UserPlus, UserCheck } from "lucide-react";
import { userService } from "../../services/userService";
import { useFollow } from "../../context/FollowContext";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";

export default function FollowListModal({ isOpen, onClose, userId, type }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const { isFollowing: isFollowingFromContext, toggleFollow } = useFollow();
  const { user: currentUser } = useAuth();
  const router = useRouter();

  const title = type === "followers" ? "Follower" : "Đang Follow";

  useEffect(() => {
    if (isOpen && userId) {
      fetchUsers(1);
    }
  }, [isOpen, userId, type]);

  const fetchUsers = async (pageNum) => {
    try {
      setLoading(true);
      const response =
        type === "followers"
          ? await userService.getFollowers(userId, { page: pageNum, limit: 20 })
          : await userService.getFollowing(userId, { page: pageNum, limit: 20 });

      const fetchedUsers = response.followers || response.following || [];
      
      if (pageNum === 1) {
        setUsers(fetchedUsers);
      } else {
        setUsers((prev) => [...prev, ...fetchedUsers]);
      }

      setHasMore(fetchedUsers.length === 20);
      setPage(pageNum);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      fetchUsers(page + 1);
    }
  };

  const handleFollowToggle = async (targetUserId) => {
    if (!currentUser) {
      router.push("/login");
      return;
    }

    try {
      await toggleFollow(targetUserId);
      // Optionally refresh the list
      fetchUsers(1);
    } catch (error) {
      console.error("Error toggling follow:", error);
    }
  };

  const handleUserClick = (targetUserId) => {
    router.push(`/profile/${targetUserId}`);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg w-full max-w-md mx-4 max-h-[600px] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-xl font-bold">{title}</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* User List */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading && users.length === 0 ? (
            <div className="flex justify-center items-center py-10">
              <div className="animate-spin w-8 h-8 border-4 border-gray-300 border-t-[#FE2C55] rounded-full"></div>
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <p>Chưa có {type === "followers" ? "follower" : "người theo dõi"} nào</p>
            </div>
          ) : (
            <>
              {users.map((user) => {
                const targetUserId = user.user_id || user.follower?.user_id || user.following?.user_id;
                const username = user.username || user.follower?.username || user.following?.username;
                const displayName = user.display_name || user.follower?.display_name || user.following?.display_name;
                const avatarUrl = user.avatar_url || user.follower?.avatar_url || user.following?.avatar_url;
                const isVerified = user.is_verified || user.follower?.is_verified || user.following?.is_verified;
                
                const isCurrentUser = currentUser && currentUser.id === targetUserId;
                const isFollowing = isFollowingFromContext(targetUserId);

                return (
                  <div
                    key={targetUserId}
                    className="flex items-center justify-between py-3 hover:bg-gray-50 px-2 rounded-lg transition-colors"
                  >
                    <div 
                      className="flex items-center gap-3 flex-1 cursor-pointer"
                      onClick={() => handleUserClick(targetUserId)}
                    >
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200">
                        <img
                          src={
                            avatarUrl ||
                            `https://api.dicebear.com/7.x/avataaars/svg?seed=${targetUserId}`
                          }
                          alt={username}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1">
                          <h3 className="font-semibold truncate">
                            {displayName || username}
                          </h3>
                          {isVerified && (
                            <svg
                              className="w-4 h-4 text-blue-500 flex-shrink-0"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" />
                            </svg>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 truncate">@{username}</p>
                      </div>
                    </div>

                    {/* Follow Button */}
                    {!isCurrentUser && currentUser && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFollowToggle(targetUserId);
                        }}
                        className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors flex items-center gap-1 ${
                          isFollowing
                            ? "bg-white border border-gray-300 text-gray-900 hover:bg-gray-50"
                            : "bg-[#fe2c55] text-white hover:bg-[#d62447]"
                        }`}
                      >
                        {isFollowing ? (
                          <>
                            <UserCheck size={14} />
                            <span>Đang Follow</span>
                          </>
                        ) : (
                          <>
                            <UserPlus size={14} />
                            <span>Follow</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}

              {/* Load More */}
              {hasMore && (
                <div className="text-center mt-4">
                  <button
                    onClick={handleLoadMore}
                    disabled={loading}
                    className="px-6 py-2 text-sm font-semibold text-[#fe2c55] hover:text-[#d62447] disabled:opacity-50"
                  >
                    {loading ? "Đang tải..." : "Xem thêm"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
