import React, { useEffect, useState } from 'react'
import { supabase } from "../supabase";
import AdminHeader from '../components/AdminHeader'
import { CiSearch } from "react-icons/ci";
import { RiDeleteBinLine } from "react-icons/ri";
import { FiEdit2, FiEye } from "react-icons/fi";
import { useSelector } from "react-redux";

const emptyForm = {
  trip_id: "",
  created_at: "",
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

  const [refImage1File, setRefImage1File] = useState(null);
  const [refImage2File, setRefImage2File] = useState(null);
  const [refImage3File, setRefImage3File] = useState(null);

  const admin = useSelector((state) => state.home.user);

  const fetchTrips = async () => {
    const { data, error } = await supabase
      .from("trip")
      .select("*");

    if (error) {
      console.log("Trip Error Code:", error?.code);
      console.log("Trip Error Message:", error?.message);
      console.log("Trip Error Details:", error?.details);
      console.log("Trip Error Hint:", error?.hint);
      setLoading(false);
      return;
    }

    console.log("FULL TRIP DATA:", JSON.stringify(data, null, 2));
    setTripsData(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  // const uploadImage = async (file) => {
  //   if (!file) return "";

  //   const fileName = `${Date.now()}-${file.name}`;

  //   const { error } = await supabase.storage
  //     .from("trip-images")
  //     .upload(fileName, file);

  //   if (error) {
  //     console.log("Upload error:", error.message);
  //     return "";
  //   }

  //   const { data } = supabase.storage
  //     .from("trip-images")
  //     .getPublicUrl(fileName);

  //   console.log("Image URL:", data.publicUrl);
  //   return data.publicUrl;
  // };

  const uploadImage = async (file) => {
    if (!file) return "";

    // spaces/special characters hatao, warna "Invalid key" error aa sakta hai
    const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
    const fileName = `${Date.now()}-${safeName}`;

    const { data: uploadData, error } = await supabase.storage
      .from("trip-images")
      .upload(fileName, file);

    console.log("Upload result:", uploadData, error);

    if (error) {
      alert("Image upload failed: " + error.message);
      return "";
    }

    const { data } = supabase.storage
      .from("trip-images")
      .getPublicUrl(fileName);

    return data.publicUrl;
  };

  const createTrip = async () => {
    const image1 = await uploadImage(refImage1File);
    const image2 = await uploadImage(refImage2File);
    const image3 = await uploadImage(refImage3File);

    if (error) {
      console.log(error);
      alert("Trip insert failed: " + error.message);
      return;
    }

    const { data, error } = await supabase
      .from("trip")
      .insert([
        {
          trip_name: tripForm.trip_name,
          travel_type: tripForm.travel_type,
          destination: tripForm.destination,
          budget: tripForm.budget,
          start_trip: tripForm.start_trip,
          end_trip: tripForm.end_trip,
          reference_image1: image1,
          reference_image2: image2,
          reference_image3: image3,
          user_id: admin.id,
          user_name: admin.full_name
        }
      ])
      .select();

    if (error) {
      console.log(error.message);
      return;
    }

    alert("Trip Created Successfully");

    setTripsData((prev) => [...prev, data[0]]);
    setShowForm(false);
    fetchTrips();

    setTripForm(emptyForm);
    setRefImage1File(null);
    setRefImage2File(null);
    setRefImage3File(null);
  };

  return (
    <div>
      <AdminHeader />
      <div style={{
        marginTop: "55px",
        paddingLeft: "20px",
        paddingRight: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "30px"
      }}>
        <div style={{
          paddingTop: "30px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          {/* Left Side */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <p style={{
              fontWeight: "600",
              fontSize: "24px",
              margin: "0px",
              gap: 0
            }}>Trips</p>
            <p style={{
              color: "gray",
              fontSize: "13px",
              margin: "0px"
            }}>Monitor and manage all trips</p>
          </div>

          {/* Button */}
          <div>
            <button
              onClick={() => setShowForm(true)}
              style={{
                color: "#fff",
                background: "#6C4E49",
                fontSize: "13px",
                paddingTop: "5px",
                paddingBottom: "5px",
                paddingLeft: "10px",
                paddingRight: "10px",
                borderRadius: "10px",
                border: "none",
                cursor: "pointer"
              }}>Create Trip
            </button>
          </div>

          {/* Modal Form */}
          {showForm && (
            <div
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
                zIndex: 1000
              }}
            >
              <div
                style={{
                  background: "white",
                  padding: "30px",
                  borderRadius: "15px",
                  width: "450px",
                  maxHeight: "90vh",
                  overflowY: "auto",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px"
                }}
              >
                <h2>Create Trip</h2>

                <input
                  placeholder="Trip Name"
                  value={tripForm.trip_name}
                  onChange={(e) => setTripForm({ ...tripForm, trip_name: e.target.value })}
                />

                <input
                  placeholder="Travel Type"
                  value={tripForm.travel_type}
                  onChange={(e) => setTripForm({ ...tripForm, travel_type: e.target.value })}
                />

                <input
                  placeholder="Destination"
                  value={tripForm.destination}
                  onChange={(e) => setTripForm({ ...tripForm, destination: e.target.value })}
                />

                <input
                  placeholder="Budget"
                  value={tripForm.budget}
                  onChange={(e) => setTripForm({ ...tripForm, budget: e.target.value })}
                />

                <label>Start Trip</label>
                <input
                  type="date"
                  value={tripForm.start_trip}
                  onChange={(e) => setTripForm({ ...tripForm, start_trip: e.target.value })}
                />

                <label>End Trip</label>
                <input
                  type="date"
                  value={tripForm.end_trip}
                  onChange={(e) => setTripForm({ ...tripForm, end_trip: e.target.value })}
                />

                {/* Reference Images */}
                <h3>Reference Images</h3>

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setRefImage1File(e.target.files[0])}
                />

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setRefImage2File(e.target.files[0])}
                />

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setRefImage3File(e.target.files[0])}
                />

                <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
                  <button
                    onClick={createTrip}
                    style={{
                      background: "#6C4E49",
                      color: "white",
                      border: "none",
                      padding: "8px 15px",
                      borderRadius: "8px",
                      cursor: "pointer"
                    }}
                  >
                    Create Trip
                  </button>

                  <button
                    onClick={() => setShowForm(false)}
                    style={{
                      background: "gray",
                      color: "white",
                      border: "none",
                      padding: "8px 15px",
                      borderRadius: "8px",
                      cursor: "pointer"
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div style={{
          background: "white",
          padding: "20px",
          borderRadius: "15px",
          boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
          marginBottom: "30px"
        }}>
          {/* Header */}
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}>
            <h1 style={{
              fontSize: "16px",
              marginBottom: "10px",
              color: "gray"
            }}>ALL TRIPS</h1>

            {/* Search Box */}
            <div style={{
              display: "flex",
              alignItems: "center",
              background: "rgba(9,48,86,0.05)",
              borderRadius: "10px",
              paddingTop: "5px",
              paddingBottom: "5px",
              paddingLeft: "10px",
              paddingRight: "10px"
            }}>
              <CiSearch style={{ marginRight: "10px", color: "gray" }} />
              <input
                type="text"
                placeholder="Search Trips..."
                style={{
                  outline: "none",
                  border: "none",
                  background: "transparent",
                  color: "gray"
                }} />
            </div>
          </div>

          {/* Table */}
          <div style={{ marginTop: "20px", marginBottom: "20px" }}>
            <table style={{
              width: "100%",
              textAlign: "left",
              borderCollapse: "collapse"
            }}>
              {/* Table Head */}
              <thead>
                <tr style={{ color: "#4e4d4d" }}>
                  <th style={{
                    fontWeight: "600",
                    paddingTop: "10px",
                    paddingBottom: "10px",
                    paddingLeft: "20px"
                  }}>Trip Name</th>
                  <th style={{ fontWeight: "600" }}>Travel Type</th>
                  <th style={{ fontWeight: "600" }}>Destination</th>
                  <th style={{ fontWeight: "600" }}>Budget</th>
                  <th style={{ fontWeight: "600" }}>Start Trip</th>
                  <th style={{ fontWeight: "600" }}>End Trip</th>
                  <th style={{ fontWeight: "600" }}>Images</th>
                  <th style={{ fontWeight: "600" }}>User Name</th>
                  <th style={{
                    fontWeight: "600",
                    textAlign: "right",
                    paddingRight: "20px"
                  }}>Actions</th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan="9"
                      style={{ textAlign: "center", padding: "20px", color: "gray" }}>
                      Loading Trips...
                    </td>
                  </tr>
                ) : tripsData.length === 0 ? (
                  <tr>
                    <td
                      colSpan="9"
                      style={{ textAlign: "center", padding: "20px", color: "gray" }}
                    >
                      No Trips Found
                    </td>
                  </tr>
                ) : (
                  tripsData.map((item, index) => {
                    // const images = [
                    //   item.reference_image1,
                    //   item.reference_image2,
                    //   item.reference_image3
                    // ].filter(Boolean);

                    const images = [
                      item.reference_image1,
                      item.reference_image2,
                      item.reference_image3
                    ].filter(Boolean);

                    if (images.length === 0 && item.image) images.push(item.image);

                    return (
                      <tr
                        key={item.trip_id || index}
                        style={{ borderTop: "1px solid #f3f4f6" }}
                      >
                        {/* Trip Name */}
                        <td style={{
                          color: "#4e4d4d",
                          fontWeight: "500",
                          paddingTop: "10px",
                          paddingBottom: "10px",
                          paddingLeft: "20px"
                        }}>
                          {item.trip_name}
                        </td>

                        {/* Travel Type */}
                        <td style={{ color: "gray" }}>{item.travel_type}</td>

                        {/* Destination */}
                        <td style={{ color: "gray" }}>{item.destination || "-"}</td>

                        {/* Budget */}
                        <td style={{ color: "gray" }}>${item.budget || 0}</td>

                        {/* Start & End */}
                        <td style={{ color: "gray" }}>{item.start_trip || "-"}</td>
                        <td style={{ color: "gray" }}>{item.end_trip || "-"}</td>

                        {/* Reference Images */}
                        <td>
                          {images.length === 0 ? (
                            <span style={{ color: "gray" }}>-</span>
                          ) : (
                            <div style={{ display: "flex", gap: "5px" }}>
                              {images.map((img, i) => (
                                <img
                                  key={i}
                                  src={img}
                                  alt={`ref-${i + 1}`}
                                  onClick={() => window.open(img, "_blank")}
                                  style={{
                                    width: "40px",
                                    height: "40px",
                                    objectFit: "cover",
                                    borderRadius: "8px",
                                    border: "1px solid #eee",
                                    cursor: "pointer"
                                  }}
                                />
                              ))}
                            </div>
                          )}
                        </td>

                        {/* User */}
                        <td style={{ color: "gray", fontWeight: "500" }}>
                          {item?.user_name || "Unknown User"}
                        </td>

                        {/* Actions */}
                        <td style={{
                          paddingTop: "10px",
                          paddingBottom: "10px",
                          paddingRight: "20px"
                        }}>
                          <div style={{
                            display: "flex",
                            justifyContent: "flex-end",
                            alignItems: "center",
                            gap: "5px"
                          }}>
                            <FiEye
                              style={{
                                width: "15px",
                                height: "20px",
                                padding: "8px",
                                borderRadius: "13px",
                                cursor: "pointer"
                              }}
                            />
                            <FiEdit2
                              style={{
                                width: "15px",
                                height: "20px",
                                padding: "8px",
                                borderRadius: "13px",
                                cursor: "pointer"
                              }}
                            />
                            <RiDeleteBinLine
                              style={{
                                width: "15px",
                                height: "20px",
                                padding: "8px",
                                borderRadius: "13px",
                                color: "#EF4444",
                                cursor: "pointer"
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
  )
}

export default Trips
