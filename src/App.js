import React, { useState, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { TrendingUp, Globe, MapPin, DollarSign, Activity, Calendar, Plus, Target } from 'lucide-react';

const SalesPerformanceDashboard = () => {
  // 활동별 매출 전환 가치 (원 단위) - 이제 사용자가 수정 가능
  const [conversionValues, setConversionValues] = useState({
    '콜드콜': 50000,        // 5만원
    '미팅': 500000,         // 50만원
    '제안서 제출': 2000000, // 200만원
    '계약 체결': 10000000,  // 1000만원
    '후속 연락': 100000     // 10만원
  });

  const [domesticTarget, setDomesticTarget] = useState(500000000); // 5억
  const [overseasTarget, setOverseasTarget] = useState(300000000); // 3억
  
  const [activities, setActivities] = useState([]);
  
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    category: '국내',
    activityType: Object.keys(conversionValues)[0] || '',
    quantity: ''
  });

  // 활동 유형 관리 상태
  const [isManagingTypes, setIsManagingTypes] = useState(false);
  const [newActivityType, setNewActivityType] = useState({ name: '', value: '' });
  const [editingType, setEditingType] = useState(null);

  const activityTypes = Object.keys(conversionValues);

  // 활동 유형 추가
  const handleAddActivityType = () => {
    if (newActivityType.name && newActivityType.value) {
      if (conversionValues[newActivityType.name]) {
        alert('이미 존재하는 활동 유형입니다.');
        return;
      }
      setConversionValues(prev => ({
        ...prev,
        [newActivityType.name]: Number(newActivityType.value)
      }));
      setNewActivityType({ name: '', value: '' });
    }
  };

  // 활동 유형 수정
  const handleUpdateActivityType = (oldName, newName, newValue) => {
    if (oldName !== newName && conversionValues[newName]) {
      alert('이미 존재하는 활동 유형입니다.');
      return;
    }
    
    const updated = { ...conversionValues };
    delete updated[oldName];
    updated[newName] = Number(newValue);
    setConversionValues(updated);
    
    // 기존 활동 기록의 타입명도 업데이트
    setActivities(prev => prev.map(act => 
      act.activityType === oldName 
        ? { ...act, activityType: newName, revenueContribution: act.quantity * Number(newValue) }
        : act
    ));
    
    setEditingType(null);
  };

  // 활동 유형 삭제
  const handleDeleteActivityType = (typeName) => {
    if (Object.keys(conversionValues).length <= 1) {
      alert('최소 1개의 활동 유형은 필요합니다.');
      return;
    }
    
    if (confirm(`"${typeName}" 유형을 삭제하시겠습니까?`)) {
      const updated = { ...conversionValues };
      delete updated[typeName];
      setConversionValues(updated);
      
      // 폼 데이터 초기화
      if (formData.activityType === typeName) {
        setFormData(prev => ({ ...prev, activityType: Object.keys(updated)[0] }));
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.quantity) {
      const quantity = Number(formData.quantity);
      const revenueContribution = conversionValues[formData.activityType] * quantity;
      
      const newActivity = {
        ...formData,
        id: Date.now(),
        quantity,
        revenueContribution,
        timestamp: new Date().toLocaleString('ko-KR')
      };
      
      setActivities(prev => [newActivity, ...prev]);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        category: '국내',
        activityType: formData.activityType,
        quantity: ''
      });
    }
  };

  const statistics = useMemo(() => {
    const domestic = activities.filter(a => a.category === '국내');
    const overseas = activities.filter(a => a.category === '해외');
    
    const domesticRevenue = domestic.reduce((sum, a) => sum + a.revenueContribution, 0);
    const overseasRevenue = overseas.reduce((sum, a) => sum + a.revenueContribution, 0);
    const totalRevenue = domesticRevenue + overseasRevenue;
    const totalTarget = domesticTarget + overseasTarget;
    
    return {
      domestic: {
        revenue: domesticRevenue,
        target: domesticTarget,
        rate: domesticTarget > 0 ? (domesticRevenue / domesticTarget * 100).toFixed(1) : 0,
        remaining: domesticTarget - domesticRevenue
      },
      overseas: {
        revenue: overseasRevenue,
        target: overseasTarget,
        rate: overseasTarget > 0 ? (overseasRevenue / overseasTarget * 100).toFixed(1) : 0,
        remaining: overseasTarget - overseasRevenue
      },
      total: {
        revenue: totalRevenue,
        target: totalTarget,
        rate: totalTarget > 0 ? (totalRevenue / totalTarget * 100).toFixed(1) : 0
      }
    };
  }, [activities, domesticTarget, overseasTarget]);

  const formatCurrency = (value) => {
    if (value >= 100000000) return `${(value / 100000000).toFixed(1)}억`;
    if (value >= 10000) return `${(value / 10000).toFixed(0)}만`;
    return `${value.toLocaleString()}원`;
  };

  const getDoughnutData = (revenue, target) => {
    const achieved = Math.min(revenue, target);
    const remaining = Math.max(target - revenue, 0);
    return [
      { name: '달성', value: achieved },
      { name: '미달성', value: remaining }
    ];
  };

  const domesticData = getDoughnutData(statistics.domestic.revenue, statistics.domestic.target);
  const overseasData = getDoughnutData(statistics.overseas.revenue, statistics.overseas.target);

  const COLORS = {
    domestic: ['#10b981', '#e5e7eb'],
    overseas: ['#8b5cf6', '#e5e7eb']
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 text-white px-3 py-2 rounded-lg shadow-xl border border-slate-700">
          <p className="text-sm font-semibold">{payload[0].name}</p>
          <p className="text-sm">{formatCurrency(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  const DoughnutChart = ({ data, colors, title, subtitle, rate }) => (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-700">
      <div className="text-center mb-4">
        <h3 className="text-xl font-bold text-white mb-1">{title}</h3>
        <p className="text-slate-400 text-sm">{subtitle}</p>
      </div>
      
      <div className="relative">
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl font-bold text-white">{rate}%</div>
            <div className="text-xs text-slate-400 mt-1">달성률</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-emerald-400 to-purple-400 bg-clip-text text-transparent mb-3 tracking-tight">
            영업 성과 트래킹 대시보드
          </h1>
          <p className="text-slate-400 text-lg">실시간 매출 달성 현황 및 활동 관리</p>
        </div>

        {/* Total Revenue Summary */}
        <div className="mb-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-8 shadow-2xl border border-blue-500/30">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-3 rounded-xl">
                <DollarSign className="text-white" size={32} />
              </div>
              <div>
                <h2 className="text-white text-2xl font-bold">총 매출 달성 현황</h2>
                <p className="text-blue-100 text-sm">전체 목표 대비 현재 달성액</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-white text-5xl font-bold">{statistics.total.rate}%</div>
              <div className="text-blue-100 text-sm mt-1">전체 달성률</div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-6 mt-6">
            <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
              <div className="text-blue-100 text-sm mb-1">현재 달성액</div>
              <div className="text-white text-3xl font-bold">{formatCurrency(statistics.total.revenue)}</div>
            </div>
            <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
              <div className="text-blue-100 text-sm mb-1">목표 매출</div>
              <div className="text-white text-3xl font-bold">{formatCurrency(statistics.total.target)}</div>
            </div>
          </div>
        </div>

        {/* Target Settings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-700">
            <label className="block text-slate-300 text-sm font-semibold mb-2">국내 영업 목표 설정</label>
            <input
              type="number"
              value={domesticTarget}
              onChange={(e) => setDomesticTarget(Number(e.target.value))}
              className="w-full bg-slate-900 text-white px-4 py-3 rounded-lg border border-slate-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
              placeholder="목표액 입력"
            />
          </div>
          <div className="bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-700">
            <label className="block text-slate-300 text-sm font-semibold mb-2">해외 영업 목표 설정</label>
            <input
              type="number"
              value={overseasTarget}
              onChange={(e) => setOverseasTarget(Number(e.target.value))}
              className="w-full bg-slate-900 text-white px-4 py-3 rounded-lg border border-slate-600 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition"
              placeholder="목표액 입력"
            />
          </div>
        </div>

        {/* Doughnut Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <DoughnutChart
            data={domesticData}
            colors={COLORS.domestic}
            title="국내 영업"
            subtitle={`${formatCurrency(statistics.domestic.revenue)} / ${formatCurrency(statistics.domestic.target)}`}
            rate={statistics.domestic.rate}
          />
          <DoughnutChart
            data={overseasData}
            colors={COLORS.overseas}
            title="해외 영업"
            subtitle={`${formatCurrency(statistics.overseas.revenue)} / ${formatCurrency(statistics.overseas.target)}`}
            rate={statistics.overseas.rate}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Activity Input Form */}
          <div className="lg:col-span-1 bg-slate-800 rounded-2xl p-6 shadow-2xl border border-slate-700">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-2.5 rounded-lg">
                <Plus className="text-white" size={20} />
              </div>
              <h2 className="text-xl font-bold text-white">활동 기록</h2>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-300 text-sm font-semibold mb-2">날짜</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    className="w-full bg-slate-900 text-white pl-10 pr-4 py-3 rounded-lg border border-slate-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-semibold mb-2">구분</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, category: '국내' }))}
                    className={`py-3 px-4 rounded-lg font-semibold transition flex items-center justify-center gap-2 ${
                      formData.category === '국내'
                        ? 'bg-emerald-600 text-white shadow-lg'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    <MapPin size={16} />
                    국내
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, category: '해외' }))}
                    className={`py-3 px-4 rounded-lg font-semibold transition flex items-center justify-center gap-2 ${
                      formData.category === '해외'
                        ? 'bg-purple-600 text-white shadow-lg'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    <Globe size={16} />
                    해외
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-semibold mb-2">활동 유형</label>
                <select
                  name="activityType"
                  value={formData.activityType}
                  onChange={handleInputChange}
                  className="w-full bg-slate-900 text-white px-4 py-3 rounded-lg border border-slate-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
                >
                  {activityTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                <div className="mt-2 text-xs text-slate-400 bg-slate-900/50 px-3 py-2 rounded">
                  💰 예상 매출: {formatCurrency(conversionValues[formData.activityType])} / 건
                </div>
                <button
                  type="button"
                  onClick={() => setIsManagingTypes(true)}
                  className="mt-2 w-full text-xs text-emerald-400 hover:text-emerald-300 transition py-2 border border-emerald-500/30 rounded-lg hover:bg-emerald-500/10"
                >
                  활동 유형 관리하기
                </button>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-semibold mb-2">활동량</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  placeholder="건수 입력"
                  className="w-full bg-slate-900 text-white px-4 py-3 rounded-lg border border-slate-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
                  required
                  min="1"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-bold py-4 px-6 rounded-lg transition shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                <Plus size={20} />
                활동 추가
              </button>
            </form>
          </div>

          {/* Revenue-Linked Timeline */}
          <div className="lg:col-span-2 bg-slate-800 rounded-2xl p-6 shadow-2xl border border-slate-700">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-2.5 rounded-lg">
                <Activity className="text-white" size={20} />
              </div>
              <h2 className="text-xl font-bold text-white">매출 연동 타임라인</h2>
            </div>

            <div className="space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar">
              {activities.length === 0 ? (
                <div className="text-center py-16 text-slate-500">
                  <Target size={48} className="mx-auto mb-4 opacity-30" />
                  <p className="text-lg">아직 등록된 활동이 없습니다</p>
                  <p className="text-sm mt-2">좌측 폼에서 활동을 추가해주세요</p>
                </div>
              ) : (
                activities.map((activity, index) => (
                  <div
                    key={activity.id}
                    className="bg-slate-900/50 rounded-xl p-4 border border-slate-700 hover:border-slate-600 transition group"
                    style={{
                      animation: `slideIn 0.3s ease-out ${index * 0.05}s both`
                    }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${
                            activity.category === '국내'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          }`}>
                            {activity.category === '국내' ? <MapPin size={12} className="mr-1" /> : <Globe size={12} className="mr-1" />}
                            {activity.category}
                          </span>
                          <span className="text-slate-400 text-xs">{activity.date}</span>
                        </div>
                        
                        <div className="flex items-baseline gap-2 mb-1">
                          <h3 className="text-white font-semibold text-lg">{activity.activityType}</h3>
                          <span className="text-slate-400 text-sm">× {activity.quantity}건</span>
                        </div>
                        
                        <p className="text-slate-500 text-xs">{activity.timestamp}</p>
                      </div>

                      <div className="text-right">
                        <div className="text-emerald-400 text-2xl font-bold">
                          +{formatCurrency(activity.revenueContribution)}
                        </div>
                        <div className="text-slate-500 text-xs mt-1">매출 기여도</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Conversion Values Reference */}
        <div className="mt-8 bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-emerald-400" />
            활동별 매출 전환 가치표
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {Object.entries(conversionValues).map(([type, value]) => (
              <div key={type} className="bg-slate-900/50 rounded-lg p-3 text-center border border-slate-700">
                <div className="text-slate-300 text-sm mb-1">{type}</div>
                <div className="text-emerald-400 font-bold">{formatCurrency(value)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Type Management Modal */}
        {isManagingTypes && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-slate-800 rounded-2xl shadow-2xl border border-slate-700 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
              <div className="sticky top-0 bg-slate-800 border-b border-slate-700 p-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">활동 유형 관리</h2>
                <button
                  onClick={() => {
                    setIsManagingTypes(false);
                    setEditingType(null);
                    setNewActivityType({ name: '', value: '' });
                  }}
                  className="text-slate-400 hover:text-white transition"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="p-6">
                {/* Add New Activity Type */}
                <div className="bg-slate-900/50 rounded-xl p-4 mb-6 border border-slate-700">
                  <h3 className="text-white font-semibold mb-4">새 활동 유형 추가</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 text-xs mb-2">활동명</label>
                      <input
                        type="text"
                        value={newActivityType.name}
                        onChange={(e) => setNewActivityType(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="예: 제품 데모"
                        className="w-full bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-600 focus:border-emerald-500 outline-none text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 text-xs mb-2">매출 전환 가치 (원)</label>
                      <input
                        type="number"
                        value={newActivityType.value}
                        onChange={(e) => setNewActivityType(prev => ({ ...prev, value: e.target.value }))}
                        placeholder="예: 1000000"
                        className="w-full bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-600 focus:border-emerald-500 outline-none text-sm"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleAddActivityType}
                    className="mt-3 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded-lg transition"
                  >
                    추가하기
                  </button>
                </div>

                {/* Existing Activity Types */}
                <div>
                  <h3 className="text-white font-semibold mb-4">기존 활동 유형</h3>
                  <div className="space-y-2">
                    {Object.entries(conversionValues).map(([type, value]) => (
                      <div key={type} className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                        {editingType === type ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <input
                                type="text"
                                defaultValue={type}
                                id={`edit-name-${type}`}
                                className="w-full bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-600 focus:border-emerald-500 outline-none text-sm"
                              />
                            </div>
                            <div className="flex gap-2">
                              <input
                                type="number"
                                defaultValue={value}
                                id={`edit-value-${type}`}
                                className="flex-1 bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-600 focus:border-emerald-500 outline-none text-sm"
                              />
                              <button
                                onClick={() => {
                                  const newName = document.getElementById(`edit-name-${type}`).value;
                                  const newValue = document.getElementById(`edit-value-${type}`).value;
                                  handleUpdateActivityType(type, newName, newValue);
                                }}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm"
                              >
                                저장
                              </button>
                              <button
                                onClick={() => setEditingType(null)}
                                className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm"
                              >
                                취소
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-white font-semibold">{type}</div>
                              <div className="text-emerald-400 text-sm">{formatCurrency(value)} / 건</div>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => setEditingType(type)}
                                className="text-blue-400 hover:text-blue-300 text-sm px-3 py-1 rounded border border-blue-500/30 hover:bg-blue-500/10 transition"
                              >
                                수정
                              </button>
                              <button
                                onClick={() => handleDeleteActivityType(type)}
                                className="text-red-400 hover:text-red-300 text-sm px-3 py-1 rounded border border-red-500/30 hover:bg-red-500/10 transition"
                              >
                                삭제
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }

        .custom-scrollbar::-webkit-scrollbar-track {
          background: #1e293b;
          border-radius: 4px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #475569;
          border-radius: 4px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #64748b;
        }
      `}</style>
    </div>
  );
};

export default SalesPerformanceDashboard;
