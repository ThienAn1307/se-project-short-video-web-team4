'use client';
import React, { useState, useEffect } from 'react';

// ==================== API FUNCTIONS ====================
// TODO: Thay thế mock data bằng API calls thực tế

/**
 * Fetch dashboard statistics (users, posts, reports)
 * @param {string} timeRange - '24h', '7d', or '1m'
 * @returns {Promise<Object>} Stats object
 */
async function fetchDashboardStats(timeRange) {
  // TODO: Replace with actual API call
  // const response = await fetch(`/api/admin/stats?range=${timeRange}`);
  // const data = await response.json();
  // return data;
  
  // Mock data
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        users: { total: 1247, change: '+12%' },
        posts: { total: 3589, change: '+8%' },
        reports: { total: 23, change: '-5%' },
      });
    }, 300);
  });
}

/**
 * Fetch chart data for activity graph
 * @param {string} timeRange - '24h', '7d', or '1m'
 * @returns {Promise<Array>} Chart data array
 */
async function fetchChartData(timeRange) {
  // TODO: Replace with actual API call
  // const response = await fetch(`/api/admin/chart?range=${timeRange}`);
  // const data = await response.json();
  // return data;
  
  // Mock data
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { day: 'T2', users: 120, posts: 280 },
        { day: 'T3', users: 150, posts: 320 },
        { day: 'T4', users: 180, posts: 380 },
        { day: 'T5', users: 160, posts: 350 },
        { day: 'T6', users: 200, posts: 420 },
        { day: 'T7', users: 220, posts: 450 },
        { day: 'CN', users: 190, posts: 400 },
      ]);
    }, 300);
  });
}

/**
 * Fetch latest posts
 * @param {number} limit - Number of posts to fetch
 * @returns {Promise<Array>} Latest posts array
 */
async function fetchLatestPosts(limit = 4) {
  // TODO: Replace with actual API call
  // const response = await fetch(`/api/admin/posts/latest?limit=${limit}`);
  // const data = await response.json();
  // return data;
  
  // Mock data
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 1, title: 'Video du lịch Đà Lạt', author: 'Nguyễn Văn A', date: '2 giờ trước', views: 1234 },
        { id: 2, title: 'Hướng dẫn nấu ăn', author: 'Trần Thị B', date: '3 giờ trước', views: 987 },
        { id: 3, title: 'Review sản phẩm công nghệ', author: 'Lê Văn C', date: '5 giờ trước', views: 2341 },
        { id: 4, title: 'Clip hài hước', author: 'Phạm Thị D', date: '7 giờ trước', views: 5678 },
      ]);
    }, 300);
  });
}

/**
 * Fetch priority alerts
 * @returns {Promise<Array>} Priority alerts array
 */
async function fetchPriorityAlerts() {
  // TODO: Replace with actual API call
  // const response = await fetch('/api/admin/alerts/priority');
  // const data = await response.json();
  // return data;
  
  // Mock data
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 1, type: 'report', message: 'Báo cáo nội dung không phù hợp - Video #4523', time: '10 phút trước', severity: 'high', status: 'pending' },
        { id: 2, type: 'report', message: 'Nhiều người báo cáo spam - User @user123', time: '25 phút trước', severity: 'high', status: 'pending' },
        { id: 3, type: 'system', message: 'Tài khoản đăng nhập bất thường - IP: 192.168.1.1', time: '1 giờ trước', severity: 'medium', status: 'pending' },
      ]);
    }, 300);
  });
}

/**
 * Handle alert processing
 * @param {number} alertId - ID of the alert to process
 * @returns {Promise<Object>} Updated alert
 */
async function handleAlertAction(alertId) {
  // TODO: Replace with actual API call
  // const response = await fetch(`/api/admin/alerts/${alertId}/process`, { method: 'POST' });
  // const data = await response.json();
  // return data;
  
  // Mock processing
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ success: true, alertId });
    }, 500);
  });
}

// ==================== COMPONENT ====================

export default function DashboardPage() {
  const [timeRange, setTimeRange] = useState('24h');
  const [loading, setLoading] = useState(true);
  
  // State for data
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [latestPosts, setLatestPosts] = useState([]);
  const [priorityAlerts, setPriorityAlerts] = useState([]);

  // Load all data
  useEffect(() => {
    loadDashboardData();
  }, [timeRange]);

  async function loadDashboardData() {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [statsData, chartDataResult, postsData, alertsData] = await Promise.all([
        fetchDashboardStats(timeRange),
        fetchChartData(timeRange),
        fetchLatestPosts(),
        fetchPriorityAlerts(),
      ]);

      setStats(statsData);
      setChartData(chartDataResult);
      setLatestPosts(postsData);
      setPriorityAlerts(alertsData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      // TODO: Show error notification to user
    } finally {
      setLoading(false);
    }
  }

  // Handle time range change
  const handleTimeRangeChange = (e) => {
    setTimeRange(e.target.value);
  };

  // Handle alert processing
  const handleProcessAlert = async (alertId) => {
    try {
      // Update alert status to 'processing'
      setPriorityAlerts(prevAlerts =>
        prevAlerts.map(alert =>
          alert.id === alertId ? { ...alert, status: 'processing' } : alert
        )
      );

      // Call API to process alert
      await handleAlertAction(alertId);

      // Update alert status to 'resolved'
      setPriorityAlerts(prevAlerts =>
        prevAlerts.map(alert =>
          alert.id === alertId ? { ...alert, status: 'resolved' } : alert
        )
      );
    } catch (error) {
      console.error('Error processing alert:', error);
      // Revert status on error
      setPriorityAlerts(prevAlerts =>
        prevAlerts.map(alert =>
          alert.id === alertId ? { ...alert, status: 'pending' } : alert
        )
      );
      // TODO: Show error notification
    }
  };

  if (loading) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Tổng quan về hệ thống</p>
      </div>

      {/* Stats Section with Time Range Dropdown */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Số liệu chính</h2>
          <select
            value={timeRange}
            onChange={handleTimeRangeChange}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            <option value="24h">24 giờ qua</option>
            <option value="7d">7 ngày qua</option>
            <option value="1m">1 tháng qua</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Users Card */}
          <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-red-500 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Người dùng</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.users?.total || 0}</p>
                <p className="text-green-600 text-sm mt-2 flex items-center">
                  <span className="mr-1">↗</span>
                  {stats?.users?.change || '0%'} so với kỳ trước
                </p>
              </div>
            </div>
          </div>

          {/* Posts Card */}
          <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-blue-500 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Bài đăng</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.posts?.total || 0}</p>
                <p className="text-green-600 text-sm mt-2 flex items-center">
                  <span className="mr-1">↗</span>
                  {stats?.posts?.change || '0%'} so với kỳ trước
                </p>
              </div>
            </div>
          </div>

          {/* Reports Card */}
          <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-amber-500 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Báo cáo cần xử lý</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.reports?.total || 0}</p>
                <p className="text-green-600 text-sm mt-2 flex items-center">
                  <span className="mr-1">↘</span>
                  {stats?.reports?.change || '0%'} so với kỳ trước
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">Biểu đồ hoạt động</h2>
        
        {/* Line Chart */}
        <div className="relative h-80 px-8 py-4">
          {/* Y-axis labels */}
          <div className="absolute left-0 top-0 bottom-12 flex flex-col justify-between text-xs text-gray-500">
            <span>500</span>
            <span>400</span>
            <span>300</span>
            <span>200</span>
            <span>100</span>
            <span>0</span>
          </div>

          {/* Chart area */}
          <div className="relative h-full ml-8">
            {/* Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="border-t border-gray-100"></div>
              ))}
            </div>

            {/* SVG for lines */}
            <svg className="absolute inset-0 w-full h-full" style={{ height: 'calc(100% - 40px)' }}>
              {/* Posts line */}
              <polyline
                points={chartData.map((data, index) => {
                  const x = (index / (chartData.length - 1)) * 100;
                  const y = 100 - (data.posts / 500) * 100;
                  return `${x}%,${y}%`;
                }).join(' ')}
                fill="none"
                stroke="#3B82F6"
                strokeWidth="3"
                className="transition-all"
              />
              
              {/* Users line */}
              <polyline
                points={chartData.map((data, index) => {
                  const x = (index / (chartData.length - 1)) * 100;
                  const y = 100 - (data.users / 500) * 100;
                  return `${x}%,${y}%`;
                }).join(' ')}
                fill="none"
                stroke="#EF4444"
                strokeWidth="3"
                className="transition-all"
              />
            </svg>

            {/* Data points */}
            <div className="absolute inset-0 flex justify-between items-end" style={{ height: 'calc(100% - 40px)' }}>
              {chartData.map((data, index) => (
                <div key={index} className="flex-1 flex flex-col items-center justify-end h-full relative">
                  {/* Posts point */}
                  <div
                    className="absolute w-3 h-3 bg-blue-500 rounded-full border-2 border-white shadow-md hover:scale-150 transition-transform cursor-pointer group"
                    style={{ 
                      bottom: `${(data.posts / 500) * 100}%`,
                      left: '50%',
                      transform: 'translateX(-50%)'
                    }}
                  >
                    <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                      Bài đăng: {data.posts}
                    </span>
                  </div>
                  
                  {/* Users point */}
                  <div
                    className="absolute w-3 h-3 bg-red-500 rounded-full border-2 border-white shadow-md hover:scale-150 transition-transform cursor-pointer group"
                    style={{ 
                      bottom: `${(data.users / 500) * 100}%`,
                      left: '50%',
                      transform: 'translateX(-50%)'
                    }}
                  >
                    <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                      Người dùng: {data.users}
                    </span>
                  </div>

                  {/* X-axis label */}
                  <span className="absolute -bottom-8 text-sm text-gray-600 font-medium">
                    {data.day}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex justify-center items-center space-x-6 mt-8">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded-full"></div>
            <span className="text-sm text-gray-600">Người dùng</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
            <span className="text-sm text-gray-600">Bài đăng</span>
          </div>
        </div>
      </div>

      {/* Bottom Section: Latest Posts and Priority Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Latest Posts */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Bài đăng mới nhất</h2>
          <div className="space-y-4">
            {latestPosts.map((post) => (
              <div
                key={post.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{post.title}</h3>
                  <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                    <span>👤 {post.author}</span>
                    <span>🕒 {post.date}</span>
                    <span>👁 {post.views.toLocaleString()}</span>
                  </div>
                </div>
                <button className="ml-4 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium">
                  Xem
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Alerts */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Cảnh báo ưu tiên</h2>
          <div className="space-y-4">
            {priorityAlerts.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Không có cảnh báo nào</p>
            ) : (
              priorityAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-lg border-l-4 transition-all ${
                  alert.status === 'resolved'
                    ? 'bg-green-50 border-green-500 opacity-60'
                    : alert.severity === 'high'
                    ? 'bg-red-50 border-red-500'
                    : 'bg-yellow-50 border-yellow-500'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-xl">
                        {alert.status === 'resolved' ? '✅' : alert.type === 'report' ? '⚠️' : '🔒'}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded ${
                          alert.status === 'resolved'
                            ? 'bg-green-200 text-green-800'
                            : alert.severity === 'high'
                            ? 'bg-red-200 text-red-800'
                            : 'bg-yellow-200 text-yellow-800'
                        }`}
                      >
                        {alert.status === 'resolved' 
                          ? 'Đã xử lý' 
                          : alert.status === 'processing'
                          ? 'Đang xử lý...'
                          : alert.severity === 'high' 
                          ? 'Cao' 
                          : 'Trung bình'}
                      </span>
                    </div>
                    <p className={`font-medium ${alert.status === 'resolved' ? 'text-gray-600 line-through' : 'text-gray-900'}`}>
                      {alert.message}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">🕒 {alert.time}</p>
                  </div>
                  
                  {(!alert.status || alert.status === 'pending') && (
                    <button 
                      onClick={() => handleProcessAlert(alert.id)}
                      className="ml-4 px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors font-medium whitespace-nowrap"
                    >
                      Xử lý
                    </button>
                  )}
                  
                  {alert.status === 'processing' && (
                    <div className="ml-4 px-3 py-1 flex items-center space-x-2">
                      <div className="animate-spin w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full"></div>
                      <span className="text-sm text-gray-600 whitespace-nowrap">Đang xử lý...</span>
                    </div>
                  )}
                  
                  {alert.status === 'resolved' && (
                    <div className="ml-4 px-3 py-1 text-sm text-green-600 font-medium whitespace-nowrap">
                      ✓ Hoàn tất
                    </div>
                  )}
                </div>
              </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}