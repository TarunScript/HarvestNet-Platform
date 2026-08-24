"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import ChatAssistant from "@/app/components/chat/ChatAssistant";
import SecondaryMenu from "@/app/components/SecondaryMenu";
import GoogleEarthFieldDrawer from "@/app/components/map/GoogleEarthFieldDrawer";
import FieldManagementModal from "@/app/components/map/FieldManagementModal";
import AuthModal from "@/app/components/auth/AuthModal";
import FarmerAccountModal from "@/app/components/account/FarmerAccountModal";
import OnboardingFlow, { OnboardingStep } from "@/app/components/onboarding/OnboardingFlow";
import ContextualTips from "@/app/components/onboarding/ContextualTips";
import FieldCreatedSuccessModal from "@/app/components/common/FieldCreatedSuccessModal";

import { useAuth } from "@/hooks/useAuth";
import { usePlots } from "@/hooks/usePlots";
import { useChat } from "@/hooks/useChat";
import { useLanguage } from "@/hooks/useLanguage";
import { PlotItem } from "@/lib/types";

// Dynamic import for Leaflet map (client-only)
const FlatMap = dynamic(() => import("@/app/components/map/FlatMap"), {
  ssr: false,
  loading: () => (
    <div className="map-loading-placeholder">
      <div className="map-spinner" />
      <p>Loading Map...</p>
    </div>
  ),
});

export default function FieldIntelligencePage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [earthDrawerOpen, setEarthDrawerOpen] = useState(false);
  const [manageFieldsOpen, setManageFieldsOpen] = useState(false);
  const [editingBoundaryPlotId, setEditingBoundaryPlotId] = useState<string | null>(null);

  // Onboarding & Contextual Mascot Guidance State
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState<OnboardingStep>("welcome");
  const [isOnboardingActive, setIsOnboardingActive] = useState(false);
  const [showContextualTips, setShowContextualTips] = useState(false);

  // Field Creation Success Popup State
  const [showCreatedSuccessModal, setShowCreatedSuccessModal] = useState(false);
  const [createdSuccessField, setCreatedSuccessField] = useState<{ name: string; boundary: any } | null>(null);

  // Drawing Points state for live Google Earth style boundary placement
  const [drawnPoints, setDrawnPoints] = useState<[number, number][]>([]);
  const mapInstanceHookRef = useRef<any>(null);

  // Authentication
  const { user, login, signup, completeOnboarding, skipOnboarding, isLoading } = useAuth();

  // Plots / Land State
  const {
    plots,
    selectedPlot,
    setSelectedPlot,
    selectPlot,
    setDefaultField,
    createPlot,
    updatePlot,
    deletePlot,
    fetchPlots,
  } = usePlots(user?.id);

  const currentField: PlotItem | null = selectedPlot || plots[0] || null;

  // Gemini AI Chat with Conversation History
  const {
    sessions,
    activeSessionId,
    messages,
    isTyping,
    isExpanded,
    setActiveSessionId,
    setIsExpanded,
    createNewSession,
    deleteSession,
    sendMessage,
    sendImage,
    setFieldContext,
  } = useChat();

  // Sync active field context with Gemini system prompt
  useEffect(() => {
    if (currentField) {
      const ctx = [
        `Active Field: ${currentField.name}`,
        `Crop: ${currentField.crop}`,
        `Acreage: ${currentField.area}`,
        `Status: ${currentField.status}`,
        `NDVI: ${currentField.ndvi}`,
      ].join("\n");
      setFieldContext(ctx);
    }
  }, [currentField, setFieldContext]);

  const handleFlyToLocation = useCallback((lat: number, lng: number) => {
    if (mapInstanceHookRef.current) {
      mapInstanceHookRef.current.flyTo([lat, lng], 16, { duration: 1.2 });
    }
  }, []);

  const handleSelectPlotById = useCallback(
    (plotId: string) => {
      selectPlot(plotId);
      const target = plots.find((p) => p.id === plotId);
      if (target?.raw?.boundary?.coordinates?.[0]?.[0]) {
        const coords = target.raw.boundary.coordinates[0];
        handleFlyToLocation(coords[0][1], coords[0][0]);
      }
    },
    [selectPlot, plots, handleFlyToLocation]
  );

  // Drawing actions: Add, Update (drag), Insert (midpoint), Undo, Clear
  const handleAddPoint = useCallback((point: [number, number]) => {
    setDrawnPoints((prev) => [...prev, point]);
  }, []);

  const handleUpdatePoint = useCallback((index: number, newPoint: [number, number]) => {
    setDrawnPoints((prev) => {
      const updated = [...prev];
      if (index >= 0 && index < updated.length) {
        updated[index] = newPoint;
      }
      return updated;
    });
  }, []);

  const handleInsertPoint = useCallback((index: number, newPoint: [number, number]) => {
    setDrawnPoints((prev) => {
      const updated = [...prev];
      updated.splice(index, 0, newPoint);
      return updated;
    });
  }, []);

  const handleUndoPoint = useCallback(() => {
    setDrawnPoints((prev) => prev.slice(0, -1));
  }, []);

  const handleClearPoints = useCallback(() => {
    setDrawnPoints([]);
  }, []);

  // Quick 5-Acre bounding box around current map center
  const handleQuickBox = useCallback(() => {
    if (mapInstanceHookRef.current) {
      const center = mapInstanceHookRef.current.getCenter();
      const delta = 0.0025;
      const box: [number, number][] = [
        [center.lat - delta, center.lng - delta],
        [center.lat + delta, center.lng - delta],
        [center.lat + delta, center.lng + delta],
        [center.lat - delta, center.lng + delta],
      ];
      setDrawnPoints(box);
    }
  }, []);

  // Start Editing boundary on the map
  const handleStartEditBoundary = useCallback((plot: PlotItem) => {
    setEditingBoundaryPlotId(plot.id);
    setSelectedPlot(plot);
    setManageFieldsOpen(false);

    const boundaryObj = plot.raw?.boundary || (plot as any).boundary;
    if (boundaryObj?.coordinates?.[0]) {
      const coords = boundaryObj.coordinates[0];
      const isClosed =
        coords.length > 3 &&
        coords[0][0] === coords[coords.length - 1][0] &&
        coords[0][1] === coords[coords.length - 1][1];
      const uniqueCoords = isClosed ? coords.slice(0, -1) : coords;
      const pts = uniqueCoords.map((c: number[]) => [c[1], c[0]] as [number, number]);
      setDrawnPoints(pts);

      if (mapInstanceHookRef.current) {
        mapInstanceHookRef.current.fitBounds(
          coords.map((c: number[]) => [c[1], c[0]]),
          { padding: [60, 60], duration: 1.2 }
        );
      }
    } else {
      setDrawnPoints([]);
    }
    setEarthDrawerOpen(true);
  }, [setSelectedPlot]);

  const [pendingLocationName, setPendingLocationName] = useState<string | undefined>(undefined);
  const [manageFieldsStep, setManageFieldsStep] = useState<"fields_list" | "field_detail" | "edit_properties" | "add_land_search">("fields_list");

  // Sync editBoundaryId parameter when plots are ready
  useEffect(() => {
    if (typeof window === "undefined" || plots.length === 0) return;
    try {
      const params = new URLSearchParams(window.location.search);
      const editBoundaryParam = params.get("editBoundaryId");
      if (editBoundaryParam) {
        const target = plots.find((p) => p.id === editBoundaryParam);
        if (target) {
          handleStartEditBoundary(target);
          const url = new URL(window.location.href);
          url.searchParams.delete("editBoundaryId");
          window.history.replaceState({}, "", url.pathname + (url.searchParams.toString() ? `?${url.searchParams.toString()}` : ""));
        }
      }
    } catch (e) {
      console.warn("editBoundary param error:", e);
    }
  }, [plots, handleStartEditBoundary]);

  // Saving the newly marked or updated field boundary
  const handleSaveField = async (plotData: {
    label: string;
    crop: string;
    variety: string;
    areaAcres: string;
    soilType: string;
    boundary: any;
    locationName?: string;
  }) => {
    const farmerId = user?.id || "farmer-demo";
    const locName = plotData.locationName || pendingLocationName;

    if (editingBoundaryPlotId) {
      updatePlot(editingBoundaryPlotId, {
        name: plotData.label,
        crop: plotData.crop,
        variety: plotData.variety,
        area: `${plotData.areaAcres} acres`,
        locationName: locName,
        raw: {
          ...(plots.find((p) => p.id === editingBoundaryPlotId)?.raw || {
            plot_id: editingBoundaryPlotId,
            farmer_id: farmerId,
          }),
          label: plotData.label,
          crop_type: plotData.crop,
          crop_variety: plotData.variety,
          location_name: locName,
          area_hectares: parseFloat(plotData.areaAcres) / 2.471,
          boundary: plotData.boundary,
        } as any,
      });

      setEditingBoundaryPlotId(null);
      setDrawnPoints([]);
      setPendingLocationName(undefined);
      setEarthDrawerOpen(false);

      if (mapInstanceHookRef.current && plotData.boundary?.coordinates?.[0]) {
        const coords = plotData.boundary.coordinates[0].map((c: number[]) => [c[1], c[0]]);
        mapInstanceHookRef.current.fitBounds(coords, { padding: [60, 60], duration: 1.2 });
      }
      return;
    }

    const res = await createPlot(farmerId, {
      label: plotData.label,
      crop: plotData.crop,
      variety: plotData.variety,
      areaAcres: plotData.areaAcres,
      soilType: plotData.soilType,
      locationName: locName,
      boundary: plotData.boundary,
    });

    // createPlot() already added the canonical PlotItem to the store,
    // set it as selectedPlot, and persisted to localStorage.
    // Do NOT create a second PlotItem here — that causes ID mismatches.
    setDrawnPoints([]);
    setPendingLocationName(undefined);
    setEarthDrawerOpen(false);
    setManageFieldsOpen(false);

    // Zoom map smoothly to the new polygon
    if (mapInstanceHookRef.current && plotData.boundary?.coordinates?.[0]) {
      const coords = plotData.boundary.coordinates[0].map((c: number[]) => [c[1], c[0]]);
      mapInstanceHookRef.current.fitBounds(coords, { padding: [60, 60], duration: 1.2 });
    }

    // Show celebratory mascot popup — store only name + boundary (lightweight)
    setCreatedSuccessField({ name: plotData.label, boundary: plotData.boundary });
    setShowCreatedSuccessModal(true);

    // If this field was created as part of the guided onboarding flow, transition to completion
    if (isOnboardingActive) {
      setIsOnboardingActive(false);
      setOnboardingStep("completed");
      setOnboardingOpen(true);
    }
  };

  const handleViewCreatedField = useCallback(() => {
    setShowCreatedSuccessModal(false);
    if (createdSuccessField?.boundary?.coordinates?.[0] && mapInstanceHookRef.current) {
      const coords = createdSuccessField.boundary.coordinates[0].map((c: number[]) => [c[1], c[0]]);
      mapInstanceHookRef.current.fitBounds(coords, { padding: [60, 60], duration: 1.2 });
    }
  }, [createdSuccessField]);

  // Check auth and onboarding status for farmer or handle incoming navigation params
  useEffect(() => {
    if (isLoading) return;

    try {
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);

        // If explicitly requested via ?auth=true or if not authenticated
        if (params.get("auth") === "true" || !user) {
          setAuthModalOpen(true);
          setOnboardingOpen(false);
          return;
        }

        // Authenticated user: close auth modal
        setAuthModalOpen(false);

        const onboardingParam = params.get("onboarding");
        if (onboardingParam === "true" && user?.hasCompletedOnboarding === false) {
          setOnboardingStep("welcome");
          setOnboardingOpen(true);
          return;
        }

        const selPlot = params.get("selectedPlotId");
        if (selPlot) {
          handleSelectPlotById(selPlot);
        }

        const manageParam = params.get("openManage");
        if (manageParam === "true") {
          setManageFieldsStep("fields_list");
          setManageFieldsOpen(true);
        }

        const addLandParam = params.get("addLand");
        if (addLandParam === "true") {
          setIsOnboardingActive(false);
          setManageFieldsStep("add_land_search");
          setManageFieldsOpen(true);
        }

        const openChatParam = params.get("openChat");
        if (openChatParam === "true") {
          setIsExpanded(true);
        }
      }

      if (!user) {
        setAuthModalOpen(true);
        setOnboardingOpen(false);
      } else if (user.hasCompletedOnboarding === false) {
        setAuthModalOpen(false);
        setOnboardingStep("welcome");
        setOnboardingOpen(true);
      } else {
        setAuthModalOpen(false);
        setOnboardingOpen(false);
      }
    } catch (e) {
      console.warn("[Onboarding] init check:", e);
    }
  }, [user, isLoading, handleSelectPlotById]);

  const handleStartFirstFieldFromOnboarding = () => {
    setOnboardingOpen(false);
    setIsOnboardingActive(true);
    setManageFieldsStep("add_land_search");
    setManageFieldsOpen(true);
  };

  const handleCompleteOnboarding = useCallback(() => {
    completeOnboarding();
    setOnboardingOpen(false);
    setIsOnboardingActive(false);
    setShowContextualTips(false);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (url.searchParams.has("onboarding") || url.searchParams.has("auth")) {
        url.searchParams.delete("onboarding");
        url.searchParams.delete("auth");
        window.history.replaceState({}, "", url.pathname + (url.searchParams.toString() ? `?${url.searchParams.toString()}` : ""));
      }
    }
  }, [completeOnboarding]);

  const handleSkipOnboarding = useCallback(() => {
    skipOnboarding();
    setOnboardingOpen(false);
    setIsOnboardingActive(false);
    setShowContextualTips(false);
    setManageFieldsOpen(false);
    setEarthDrawerOpen(false);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (url.searchParams.has("onboarding") || url.searchParams.has("auth")) {
        url.searchParams.delete("onboarding");
        url.searchParams.delete("auth");
        window.history.replaceState({}, "", url.pathname + (url.searchParams.toString() ? `?${url.searchParams.toString()}` : ""));
      }
    }
  }, [skipOnboarding]);

  const farmerDisplayName = user?.name || "Arjun Kumar";
  const farmerInitials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "AK";

  return (
    <div className="gemini-app-root">
      {/* 1. Full Edge-to-Edge Map Canvas with Draggable Vertices & Midpoint Insertion */}
      <FlatMap
        field={currentField}
        allPlots={plots}
        onOpenManageFields={() => {
          setManageFieldsStep("fields_list");
          setManageFieldsOpen(true);
        }}
        onSelectPlot={handleSelectPlotById}
        onMenuToggle={() => setMenuOpen(!menuOpen)}
        isDrawingMode={earthDrawerOpen}
        drawnPoints={drawnPoints}
        onMapClickAddPoint={handleAddPoint}
        onUpdatePoint={handleUpdatePoint}
        onInsertPoint={handleInsertPoint}
        mapInstanceHookRef={mapInstanceHookRef}
        onOpenAccount={() => router.push("/account")}
        farmerInitials={farmerInitials}
        isChatOpen={isExpanded}
        onChatToggle={() => setIsExpanded(!isExpanded)}
      />

      {/* 2. Large Mobile-Friendly Bottom Field Boundary Drawer */}
      <GoogleEarthFieldDrawer
        isOpen={earthDrawerOpen}
        onClose={() => {
          setEarthDrawerOpen(false);
          setEditingBoundaryPlotId(null);
          setDrawnPoints([]);
          setPendingLocationName(undefined);
        }}
        onSaveField={handleSaveField}
        drawnPoints={drawnPoints}
        onAddPoint={handleAddPoint}
        onUndoPoint={handleUndoPoint}
        onClearPoints={handleClearPoints}
        onQuickBox={handleQuickBox}
        initialFieldName={plots.find((p) => p.id === editingBoundaryPlotId)?.name || (isOnboardingActive ? "My First Field" : "North Field")}
        initialCrop={plots.find((p) => p.id === editingBoundaryPlotId)?.crop || "Wheat"}
        initialVariety={plots.find((p) => p.id === editingBoundaryPlotId)?.variety || "Unknown / Not specified"}
        initialLocationName={pendingLocationName}
        isEditingExisting={!!editingBoundaryPlotId}
      />

      {/* 2b. Complete Field Management Modal */}
      <FieldManagementModal
        isOpen={manageFieldsOpen}
        onClose={() => setManageFieldsOpen(false)}
        plots={plots}
        selectedPlot={currentField}
        onSelectPlot={handleSelectPlotById}
        onUpdatePlot={updatePlot}
        onDeletePlot={deletePlot}
        onSetDefaultField={setDefaultField}
        onFlyToLocation={handleFlyToLocation}
        initialStep={isOnboardingActive ? "add_land_search" : manageFieldsStep}
        onStartAddLand={(lat, lng, locName) => {
          setEditingBoundaryPlotId(null);
          setManageFieldsOpen(false);
          setDrawnPoints([]);
          setPendingLocationName(locName);
          if (lat && lng) {
            handleFlyToLocation(lat, lng);
          }
          setEarthDrawerOpen(true);
        }}
        onEditBoundary={handleStartEditBoundary}
      />

      {/* 3. Gemini-Style Chat Interface with Visual Gradient Fade */}
      {!earthDrawerOpen && (
        <ChatAssistant
          messages={messages}
          isTyping={isTyping}
          isExpanded={isExpanded}
          onToggleExpand={() => setIsExpanded(!isExpanded)}
          onSendMessage={(text) => sendMessage(text)}
          onSendImage={sendImage}
          onSuggestionClick={(s) => sendMessage(s)}
          currentField={currentField}
          allPlots={plots}
          onSelectPlot={handleSelectPlotById}
          onMenuToggle={() => setMenuOpen(!menuOpen)}
        />
      )}

      {/* 4. Gemini Left Sidebar */}
      <SecondaryMenu
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={(id) => {
          setActiveSessionId(id);
          setIsExpanded(true);
        }}
        onNewSession={createNewSession}
        onDeleteSession={deleteSession}
        onOpenManageLand={() => setManageFieldsOpen(true)}
        onOpenChat={() => setIsExpanded(true)}
      />

      {/* 5. Google-Style Onboarding Flow */}
      <OnboardingFlow
        isOpen={onboardingOpen}
        step={onboardingStep}
        setStep={setOnboardingStep}
        onStartFirstField={handleStartFirstFieldFromOnboarding}
        onComplete={handleCompleteOnboarding}
        onSkip={handleSkipOnboarding}
        allowSkip={true}
      />

      {/* 6. Contextual Mascot Post-Onboarding Tips */}
      <ContextualTips
        isActive={showContextualTips}
        onDismissAll={() => setShowContextualTips(false)}
      />

      {/* 6b. Field Creation Success Modal with Mascot & View Field Button */}
      <FieldCreatedSuccessModal
        isOpen={showCreatedSuccessModal}
        fieldName={createdSuccessField?.name || ""}
        onViewField={handleViewCreatedField}
      />

      {/* 7. Farmer Account & Identity Modal (View Account) */}
      <FarmerAccountModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        plots={plots}
        onOpenManageFields={() => setManageFieldsOpen(true)}
      />

      {/* 8. Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => {
          if (user) {
            setAuthModalOpen(false);
          }
        }}
        onSuccess={(u) => {
          setAuthModalOpen(false);
          if (typeof window !== "undefined" && window.location.search.includes("auth=true")) {
            window.history.replaceState({}, "", "/");
          }
          if (u.hasCompletedOnboarding === false) {
            setOnboardingStep("welcome");
            setOnboardingOpen(true);
          } else {
            setOnboardingOpen(false);
          }
        }}
        login={login}
        signup={signup}
      />
    </div>
  );
}
