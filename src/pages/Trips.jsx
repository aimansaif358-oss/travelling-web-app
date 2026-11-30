
import React, { useEffect, useState } from "react";
import { supabase } from "../supabase";
import AdminHeader from "../components/AdminHeader";
import { CiSearch } from "react-icons/ci";
import { RiDeleteBinLine } from "react-icons/ri";
import { FiEdit2, FiEye } from "react-icons/fi";
import { useSelector } from "react-redux";

const emptyForm = {
  trip_id: "",
  trip_name: "",
  travel_type: "",
  start_trip: "",
  end_trip: "",
  destination: "",
  budget: "",
  reference_image1: "",
  reference_image2: "",
  reference_image3: "",
};

function Trips() {
  const [tripsData, setTripsData] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [tripForm, setTripForm] = useState(emptyForm);

  const [showView, setShowView] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);

  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const [refImage1File, setRefImage1File] = useState(null);
  const [refImage2File, setRefImage2File] = useState(null);
  const [refImage3File, setRefImage3File] = useState(null);

  const [search, setSearch] = useState("");

  const admin = useSelector((state) => state.home.user);

  // Fetch all trips
  const fetchTrips = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("trip")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.log("Trip Fetch Error:", error);
      alert(error.message);
      setLoading(false);
      return;
    }

    setTripsData(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  // Reset form
  const resetForm = () => {
    setTripForm({ ...emptyForm });
    setEditMode(false);

    setRefImage1File(null);
    setRefImage2File(null);
    setRefImage3File(null);
  };

  // Open create modal
  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  // Close modal
  const closeForm = () => {
    setShowForm(false);
    resetForm();
  };

  // Upload image to Supabase Storage
  const uploadImage = async (file) => {
    if (!file) return "";

    const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
    const fileName = `${Date.now()}-${safeName}`;

    const { error } = await supabase.storage
      .from("trip-images")
      .upload(fileName, file);

    if (error) {
      console.log("Image Upload Error:", error);
      throw new Error(error.message);
    }

    const { data } = supabase.storage
      .from("trip-images")
      .getPublicUrl(fileName);

    return data.publicUrl;
  };

  // Create new trip
  const createTrip = async () => {
    if (!tripForm.trip_name.trim()) {
      alert("Please enter trip name");
      return;
    }

    if (!tripForm.destination.trim()) {
      alert("Please enter destination");
      return;
    }

    if (tripForm.start_trip && tripForm.end_trip &&
        tripForm.end_trip < tripForm.start_trip) {
      alert("End date cannot be before start date");
      return;
    }

    if (!admin?.id) {
      alert("Admin user not found. Please login again.");
      return;
    }

    try {
      setSaving(true);

      const image1 = await uploadImage(refImage1File);
      const image2 = await uploadImage(refImage2File);
      const image3 = await uploadImage(refImage3File);

      const { data, error } = await supabase
        .from("trip")
        .insert([
          {
            trip_name: tripForm.trip_name.trim(),
            travel_type: tripForm.travel_type,
            destination: tripForm.destination.trim(),
            budget: tripForm.budget || null,
            start_trip: tripForm.start_trip || null,
            end_trip: tripForm.end_trip || null,
            reference_image1: image1,
            reference_image2: image2,
            reference_image3: image3,
            user_id: admin.id,
            user_name: admin.full_name || "",
          },
        ])
        .select();

      if (error) throw error;

      alert("Trip Created Successfully!");

      setShowForm(false);
      resetForm();
      await fetchTrips();

    } catch (error) {
      console.log("Create Trip Error:", error);
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Delete trip
  const deleteTrip = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this trip?"
    );

    if (!confirmDelete) return;

    const { error } = await supabase
      .from("trip")
      .delete()
      .eq("trip_id", id);

    if (error) {
      console.log("Delete Error:", error);
      alert(error.message);
      return;
    }

    alert("Trip Deleted Successfully!");

    setTripsData((prev) =>
      prev.filter((item) => item.trip_id !== id)
    );
  };

  // View trip details
  const viewTrip = (trip) => {
    setSelectedTrip(trip);
    setShowView(true);
  };

  // Open edit modal
  const editTrip = (trip) => {
    setTripForm({
      trip_id: trip.trip_id,
      trip_name: trip.trip_name || "",
      travel_type: trip.travel_type || "",
      destination: trip.destination || "",
      budget: trip.budget ?? "",
      start_trip: trip.start_trip || "",
      end_trip: trip.end_trip || "",
      reference_image1: trip.reference_image1 || "",
      reference_image2: trip.reference_image2 || "",
      reference_image3: trip.reference_image3 || "",
    });

    setRefImage1File(null);
    setRefImage2File(null);
    setRefImage3File(null);

    setEditMode(true);
    setShowForm(true);
  };

  // Update existing trip
  const updateTrip = async () => {
    if (!tripForm.trip_name.trim()) {
      alert("Please enter trip name");
      return;
    }

    if (!tripForm.destination.trim()) {
      alert("Please enter destination");
      return;
    }

    if (tripForm.start_trip && tripForm.end_trip &&
        tripForm.end_trip < tripForm.start_trip) {
      alert("End date cannot be before start date");
      return;
    }

    try {
      setSaving(true);

      const image1 = refImage1File
        ? await uploadImage(refImage1File)
        : tripForm.reference_image1;

      const image2 = refImage2File
        ? await uploadImage(refImage2File)
        : tripForm.reference_image2;

      const image3 = refImage3File
        ? await uploadImage(refImage3File)
        : tripForm.reference_image3;

      const { error } = await supabase
        .from("trip")
        .update({
          trip_name: tripForm.trip_name.trim(),
          travel_type: tripForm.travel_type,
          destination: tripForm.destination.trim(),
          budget: tripForm.budget || null,
          start_trip: tripForm.start_trip || null,
          end_trip: tripForm.end_trip || null,
          reference_image1: image1,
          reference_image2: image2,
          reference_image3: image3,
        })
        .eq("trip_id", tripForm.trip_id);

      if (error) throw error;

      alert("Trip Updated Successfully!");

      setShowForm(false);
      resetForm();
      await fetchTrips();

    } catch (error) {
      console.log("Update Trip Error:", error);
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Search trips
  const filteredTrips = tripsData.filter((item) => {
    const searchValue = search.toLowerCase().trim();

    return (
      (item.trip_name || "").toLowerCase().includes(searchValue) ||
      (item.travel_type || "").toLowerCase().includes(searchValue) ||
      (item.destination || "").toLowerCase().includes(searchValue) ||
      (item.user_name || "").toLowerCase().includes(searchValue)
    );
  });

  return (
    <div>
      <AdminHeader />

      <div
        style={{
          marginTop: "55px",
          padding: "30px 20px",
          display: "flex",
          flexDirection: "column",
          gap: "30px",
        }}
      >
        {/* Page Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <p style={{ fontWeight: "600", fontSize: "24px", margin: 0 }}>
              Trips
            </p>

            <p style={{ color: "gray", fontSize: "13px", margin: 0 }}>
              Monitor and manage all trips
            </p>
          </div>

          <button
            onClick={openCreateForm}
            style={{
              color: "#fff",
              background: "#6C4E49",
              fontSize: "13px",
              padding: "8px 12px",
              borderRadius: "10px",
              border: "none",
              cursor: "pointer",
            }}
          >
            Create Trip
          </button>
        </div>

        {/* Create / Edit Modal */}
        {showForm && (
          <div
            onClick={closeForm}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              background: "rgba(0,0,0,0.5)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 1000,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "white",
                padding: "30px",
                borderRadius: "15px",
                width: "450px",
                maxWidth: "90%",
                maxHeight: "90vh",
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              <h2>{editMode ? "Edit Trip" : "Create Trip"}</h2>

              <input
                placeholder="Trip Name"
                value={tripForm.trip_name}
                onChange={(e) =>
                  setTripForm({ ...tripForm, trip_name: e.target.value })
                }
              />

              <input
                placeholder="Travel Type"
                value={tripForm.travel_type}
                onChange={(e) =>
                  setTripForm({ ...tripForm, travel_type: e.target.value })
                }
              />

              <input
                placeholder="Destination"
                value={tripForm.destination}
                onChange={(e) =>
                  setTripForm({ ...tripForm, destination: e.target.value })
                }
              />

              <input
                type="number"
                placeholder="Budget"
                value={tripForm.budget}
                onChange={(e) =>
                  setTripForm({ ...tripForm, budget: e.target.value })
                }
              />

              <label>Start Trip</label>
              <input
                type="date"
                value={tripForm.start_trip}
                onChange={(e) =>
                  setTripForm({ ...tripForm, start_trip: e.target.value })
                }
              />

              <label>End Trip</label>
              <input
                type="date"
                value={tripForm.end_trip}
                onChange={(e) =>
                  setTripForm({ ...tripForm, end_trip: e.target.value })
                }
              />

              <h3>Reference Images</h3>

              <label>Image 1</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setRefImage1File(e.target.files?.[0] || null)
                }
              />

              <label>Image 2</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setRefImage2File(e.target.files?.[0] || null)
                }
              />

              <label>Image 3</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setRefImage3File(e.target.files?.[0] || null)
                }
              />

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  marginTop: "15px",
                }}
              >
                <button
                  onClick={editMode ? updateTrip : createTrip}
                  disabled={saving}
                  style={{
                    background: "#6C4E49",
                    color: "white",
                    border: "none",
                    padding: "8px 15px",
                    borderRadius: "8px",
                    cursor: saving ? "not-allowed" : "pointer",
                    opacity: saving ? 0.7 : 1,
                  }}
                >
                  {saving
                    ? "Please Wait..."
                    : editMode
                    ? "Update Trip"
                    : "Create Trip"}
                </button>

                <button
                  onClick={closeForm}
                  disabled={saving}
                  style={{
                    background: "gray",
                    color: "white",
                    border: "none",
                    padding: "8px 15px",
                    borderRadius: "8px",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* View Trip Modal */}
        {showView && selectedTrip && (
          <div
            onClick={() => setShowView(false)}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              background: "rgba(0,0,0,0.5)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 1000,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "white",
                padding: "30px",
                borderRadius: "15px",
                width: "450px",
                maxWidth: "90%",
                maxHeight: "90vh",
                overflowY: "auto",
              }}
            >
              <h2>Trip Details</h2>

              <p><b>Trip Name:</b> {selectedTrip.trip_name}</p>
              <p><b>Travel Type:</b> {selectedTrip.travel_type}</p>
              <p><b>Destination:</b> {selectedTrip.destination}</p>
              <p><b>Budget:</b> ${selectedTrip.budget || 0}</p>
              <p><b>Start Date:</b> {selectedTrip.start_trip || "-"}</p>
              <p><b>End Date:</b> {selectedTrip.end_trip || "-"}</p>
              <p><b>Created By:</b> {selectedTrip.user_name || "Unknown User"}</p>

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  marginTop: "15px",
                  flexWrap: "wrap",
                }}
              >
                {[
                  selectedTrip.reference_image1,
                  selectedTrip.reference_image2,
                  selectedTrip.reference_image3,
                ].filter(Boolean).map((img, index) => (
                  <img
                    key={index}
                    src={img}
                    alt={`Trip reference ${index + 1}`}
                    style={{
                      width: "80px",
                      height: "80px",
                      objectFit: "cover",
                      borderRadius: "8px",
                    }}
                  />
                ))}
              </div>

              <button
                onClick={() => setShowView(false)}
                style={{
                  marginTop: "20px",
                  background: "gray",
                  color: "white",
                  border: "none",
                  padding: "8px 15px",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Trips Table */}
        <div
          style={{
            background: "white",
            padding: "20px",
            borderRadius: "15px",
            boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
            marginBottom: "30px",
            overflowX: "auto",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "15px",
              flexWrap: "wrap",
            }}
          >
            <h1 style={{ fontSize: "16px", color: "gray" }}>
              ALL TRIPS
            </h1>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: "rgba(9,48,86,0.05)",
                borderRadius: "10px",
                padding: "5px 10px",
              }}
            >
              <CiSearch style={{ marginRight: "10px", color: "gray" }} />

              <input
                type="text"
                placeholder="Search Trips..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  outline: "none",
                  border: "none",
                  background: "transparent",
                  color: "gray",
                }}
              />
            </div>
          </div>

          <div style={{ marginTop: "20px", marginBottom: "20px" }}>
            <table
              style={{
                width: "100%",
                textAlign: "left",
                borderCollapse: "collapse",
                minWidth: "900px",
              }}
            >
              <thead>
                <tr style={{ color: "#4e4d4d" }}>
                  <th style={{ padding: "10px 20px", fontWeight: "600" }}>Trip Name</th>
                  <th style={{ fontWeight: "600" }}>Travel Type</th>
                  <th style={{ fontWeight: "600" }}>Destination</th>
                  <th style={{ fontWeight: "600" }}>Budget</th>
                  <th style={{ fontWeight: "600" }}>Start Trip</th>
                  <th style={{ fontWeight: "600" }}>End Trip</th>
                  <th style={{ fontWeight: "600" }}>Images</th>
                  <th style={{ fontWeight: "600" }}>User Name</th>
                  <th style={{ textAlign: "right", paddingRight: "20px", fontWeight: "600" }}>
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="9" style={{ textAlign: "center", padding: "20px", color: "gray" }}>
                      Loading Trips...
                    </td>
                  </tr>
                ) : filteredTrips.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ textAlign: "center", padding: "20px", color: "gray" }}>
                      {search.trim() ? "No Matching Trips Found" : "No Trips Found"}
                    </td>
                  </tr>
                ) : (
                  filteredTrips.map((item) => {
                    const images = [
                      item.reference_image1,
                      item.reference_image2,
                      item.reference_image3,
                    ].filter(Boolean);

                    if (images.length === 0 && item.image) {
                      images.push(item.image);
                    }

                    return (
                      <tr
                        key={item.trip_id}
                        style={{ borderTop: "1px solid #f3f4f6" }}
                      >
                        <td style={{ padding: "10px 20px", color: "#4e4d4d", fontWeight: "500" }}>
                          {item.trip_name}
                        </td>

                        <td style={{ color: "gray" }}>{item.travel_type || "-"}</td>
                        <td style={{ color: "gray" }}>{item.destination || "-"}</td>
                        <td style={{ color: "gray" }}>${item.budget || 0}</td>
                        <td style={{ color: "gray" }}>{item.start_trip || "-"}</td>
                        <td style={{ color: "gray" }}>{item.end_trip || "-"}</td>

                        <td>
                          {images.length === 0 ? (
                            <span style={{ color: "gray" }}>-</span>
                          ) : (
                            <div style={{ display: "flex", gap: "5px" }}>
                              {images.map((img, index) => (
                                <img
                                  key={index}
                                  src={img}
                                  alt={`Trip ${index + 1}`}
                                  onClick={() => window.open(img, "_blank")}
                                  style={{
                                    width: "40px",
                                    height: "40px",
                                    objectFit: "cover",
                                    borderRadius: "8px",
                                    border: "1px solid #eee",
                                    cursor: "pointer",
                                  }}
                                />
                              ))}
                            </div>
                          )}
                        </td>

                        <td style={{ color: "gray", fontWeight: "500" }}>
                          {item.user_name || "Unknown User"}
                        </td>

                        <td style={{ padding: "10px 20px" }}>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "flex-end",
                              alignItems: "center",
                              gap: "5px",
                            }}
                          >
                            <FiEye
                              title="View Trip"
                              onClick={() => viewTrip(item)}
                              style={{
                                width: "15px",
                                height: "20px",
                                padding: "8px",
                                borderRadius: "13px",
                                cursor: "pointer",
                              }}
                            />

                            <FiEdit2
                              title="Edit Trip"
                              onClick={() => editTrip(item)}
                              style={{
                                width: "15px",
                                height: "20px",
                                padding: "8px",
                                borderRadius: "13px",
                                cursor: "pointer",
                              }}
                            />

                            <RiDeleteBinLine
                              title="Delete Trip"
                              onClick={() => deleteTrip(item.trip_id)}
                              style={{
                                width: "15px",
                                height: "20px",
                                padding: "8px",
                                borderRadius: "13px",
                                color: "#EF4444",
                                cursor: "pointer",
                              }}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Trips;
