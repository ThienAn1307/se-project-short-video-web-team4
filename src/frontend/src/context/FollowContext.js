"use client";
import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { interactionService } from "../services/interactionService";
import { useAuth } from "./AuthContext";

const FollowContext = createContext();

export const useFollow = () => {
  const context = useContext(FollowContext);
  if (!context) {
    throw new Error("useFollow must be used within a FollowProvider");
  }
  return context;
};

export const FollowProvider = ({ children }) => {
  const auth = useAuth();
  // Store follow status for each user: { userId: true/false }
  const [followStatus, setFollowStatus] = useState({});

  // Clear all follow status (for logout)
  const clearFollowStatus = useCallback(() => {
    console.log('🧹 FollowContext - Clearing all follow status');
    setFollowStatus({});
  }, []);

  // Register clearFollowStatus with AuthContext on mount
  useEffect(() => {
    if (auth?.registerClearFollowStatus) {
      auth.registerClearFollowStatus(clearFollowStatus);
    }
  }, [auth, clearFollowStatus]);

  // Get follow status for a user
  const isFollowing = useCallback(
    (userId) => {
      return followStatus[userId] || false;
    },
    [followStatus]
  );

  // Set follow status for a user (for initial load)
  const setUserFollowStatus = useCallback((userId, status) => {
    console.log('📝 FollowContext - Setting user follow status:', { userId, status });
    setFollowStatus((prev) => ({
      ...prev,
      [userId]: status,
    }));
  }, []);

  // Toggle follow status and call API
  const toggleFollow = useCallback(
    async (userId) => {
      const currentStatus = followStatus[userId] || false;
      const newStatus = !currentStatus;

      console.log('🔄 FollowContext - Toggle follow:', { userId, currentStatus, newStatus });

      // Optimistic update
      setFollowStatus((prev) => {
        const updated = { ...prev, [userId]: newStatus };
        console.log('💾 FollowContext - Updated status:', updated);
        return updated;
      });

      try {
        if (currentStatus) {
          // Currently following -> unfollow
          await interactionService.unfollowUser(userId);
        } else {
          // Not following -> follow
          await interactionService.followUser(userId);
        }
        console.log('✅ FollowContext - API call successful');
        return { success: true, isFollowing: newStatus };
      } catch (error) {
        // Revert on error
        console.error('❌ FollowContext - API call failed, reverting');
        setFollowStatus((prev) => ({
          ...prev,
          [userId]: currentStatus,
        }));
        console.error("Error toggling follow:", error);
        return { success: false, isFollowing: currentStatus, error };
      }
    },
    [followStatus]
  );

  // Follow a user
  const followUser = useCallback(
    async (userId) => {
      // Optimistic update
      setFollowStatus((prev) => ({
        ...prev,
        [userId]: true,
      }));

      try {
        await interactionService.followUser(userId);
        return { success: true };
      } catch (error) {
        // Revert on error
        setFollowStatus((prev) => ({
          ...prev,
          [userId]: false,
        }));
        console.error("Error following user:", error);
        return { success: false, error };
      }
    },
    []
  );

  // Unfollow a user
  const unfollowUser = useCallback(
    async (userId) => {
      // Optimistic update
      setFollowStatus((prev) => ({
        ...prev,
        [userId]: false,
      }));

      try {
        await interactionService.unfollowUser(userId);
        return { success: true };
      } catch (error) {
        // Revert on error
        setFollowStatus((prev) => ({
          ...prev,
          [userId]: true,
        }));
        console.error("Error unfollowing user:", error);
        return { success: false, error };
      }
    },
    []
  );

  const value = {
    followStatus,
    isFollowing,
    setUserFollowStatus,
    toggleFollow,
    followUser,
    unfollowUser,
    clearFollowStatus,
  };

  return (
    <FollowContext.Provider value={value}>{children}</FollowContext.Provider>
  );
};
