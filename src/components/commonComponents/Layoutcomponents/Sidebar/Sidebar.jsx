import AppTypography from "../../AppTypography";
import { schoolYearLabel } from "../../../SchoolYear/schoolYearApi";
import React, { useState, useEffect } from "react";
import {
  Modal,
  Layout,
  Menu,
  Form,
  Image,
  Select,
  Typography,
  Popover,
  Input,
  Row,
  Drawer,
  Col,
  Space,
  Button,
  message,
} from "antd";
import mycareer from "../../../../assets/newlogo.png";
import myCareer from "../../../../assets/newlogo.png";
import logout from "../../../../assets/logout.svg";
import logout1 from "../../../../assets/logout1.svg";
import edit from "../../../../assets/edit.svg";
import editwhite from "../../../../assets/editwhite.svg";
import adthe from "../../../../assets/adthe.svg";
import pass from "../../../../assets/pass.svg";
import profileInput from "../../../../assets/profileInput.svg";
import dropdownIcon from "../../../../assets/dropdownIcon.svg";
import phoneIcon from "../../../../assets/phone.svg";
import { convertBase64 } from "../../../../utils/helper";
import { useLocation, useNavigate } from "react-router-dom";
import { removeToken } from "../../../../utils/LocalStorage";
import {
  HomeSvg,
  EducationalSvg,
  CalculatorSvg,
  GoalSvg,
  ProfileSvg,
  AssesmentSvg,
  StudySvg,
  ChoicesSvg,
  ReportIcon,
  WorkDiaryIcon,
} from "../../../../utils/svg";
import { API_URL } from "../../../../utils/constants";
import "./SidebarStyle.css";
import {
  getApiWithAuth,
  getApiWithoutAuth,
  patchApiWithAuth,
} from "../../../../utils/api";
import MyCareerGuidanceButton from "../../MyCareerGuidanceButton";
import {
  CloseOutlined,
  MenuFoldOutlined,
  MenuOutlined,
  PlusOutlined,
  PlayCircleOutlined,
} from "@ant-design/icons";
import { useSubscribe } from "../../../../context/subscribe";
import { clearActiveAccountView } from "../../../../utils/accountView";
import { AnalogClock } from "../../../clock/clock";
import { DemoVideoModal } from "../../index";
const { Content, Sider, Header } = Layout;
const Sidebar = ({ children, flags }) => {
  const { setSubscribe } = useSubscribe();
  const navigate = useNavigate();
  const location = useLocation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDemoVideoModalOpen, setIsDemoVideoModalOpen] = useState(false);
  const [showFloatingButton, setShowFloatingButton] = useState(false);
  const [isFloatingButtonDismissed, setIsFloatingButtonDismissed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isFloatingButtonDismissed) {
        setShowFloatingButton(true);
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, [isFloatingButtonDismissed]);

  const [collapsed, setCollapsed] = useState(false);
  const [selectedMenuItem, setSelectedMenuItem] = useState("Overview");
  const [userData, setUserData] = useState({});
  const [updateData, setUpdateData] = useState({});
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [schools, setSchools] = useState([]);
  const [loading2, setLoading2] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [screenSize, setScreenSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [Url, setUrl] = useState(null);
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState("left");
  const [userDatas, setUserDatas] = useState({});
  const getUserDatas = async () => {
    const response = await getApiWithAuth(API_URL.SUBS);
    if (response?.data?.status === 200) {
      setUserDatas(response.data.data);
    } else {
    }
  };
  const currentUrl = location.pathname;

  useEffect(() => {
    getUserDatas();
  }, []);

  const showDrawer = () => {
    setOpen(true);
  };
  const onClose = () => {
    setOpen(false);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };
  useEffect(() => {
    const handleResize = () => {
      setScreenSize({ width: window.innerWidth, height: window.innerHeight });
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const { Title } = Typography;

  const handleEditClick = () => {
    setEditMode(!editMode);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });
    setUpdateData({ ...updateData, [name]: value });
  };

  const handleSelect = (schoolValue) => {
    setUpdateData({ ...updateData, school: schoolValue });
  };

  useEffect(() => {
    getUserData();
  }, []);

  const getUserData = async () => {
    setLoading(true);
    const response = await getApiWithAuth(API_URL.GETUSER);
    if (response?.data?.status === 200) {
      setUserData(response.data.data);
      setLoading(false);
    } else {
      setLoading(false);
    }
  };

  const handleMenuItemClick = (key) => {
    setSelectedMenuItem(key);
    toggleSidebar();
  };

  useEffect(() => {
    getSchools();
  }, []);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword); // Toggling password visibility
  };

  const getSchools = async () => {
    const response = await getApiWithoutAuth(API_URL.GETUSERSCHOOL);
    if (response?.data?.success) {
      const school = response.data.data?.map((item) => {
        return {
          value: item.pk,
          label: item.school,
        };
      });
      setSchools(school);
      setLoading(false);
    } else {
      setLoading(false);
    }
  };

  const showModal = () => {
    setIsModalOpen(true);
  };
  const handleCancel = () => {
    setIsModalOpen(false);
    setEditMode(false);
    getUserData();
  };

  const handleUpdate = async () => {
    setLoading2(true);
    const response = await patchApiWithAuth(API_URL.GETUSER2, updateData);

    if (response.data.status === 200) {
      setIsModalOpen(false);
      getUserData();
      setEditMode(false);
      setLoading2(false);
      message.success("Data Upadte");
    } else {
      setLoading2(false);
    }
  };

  const handleImageChange = async (event) => {
    const file = event.target.files[0];
    const base64 = await convertBase64(file);
    setUpdateData({ ...updateData, profile_image: base64 });
    setUserData({ ...userData, profile_image: base64 });
  };

  const componentsSwtich = (key) => {
    // If currently on a page with unsaved changes and trying to leave, show confirmation
    if (
      sessionStorage.getItem("unsave") &&
      sessionStorage.getItem("unsave") === "true"
    ) {
      Modal.confirm({
        title: "Unsaved Changes",
        content: "You have unsaved changes. Are you sure you want to leave this page?",
        okText: "Leave",
        cancelText: "Stay",
        okButtonProps: { type: "primary", danger: true },
        onOk: () => {
          sessionStorage.removeItem("unsave");
          performNavigation(key);
        },
      });
      return;
    }
    performNavigation(key);
  };

  const performNavigation = (key) => {
    setSelectedMenuItem(key);

    if (key === "Overview") {
      navigate("/dashboard");
    } else if (key === "CAOCalculator") {
      navigate("/cao-calculator");
    } else if (key === "MyGoals") {
      navigate("/my-goals");
    } else if (key === "CoverLater") {
      navigate("/cover-letter");
    } else if (key === "SelfAssessment") {
      navigate("/self-assesment");
    } else if (key === "EducationalGuidance") {
      navigate("/educational-guidance");
    } else if (key === "MyChoices") {
      navigate("/my-choices"); // No alert when navigating to "MyChoices"
    } else if (key === "ChatBot") {
      navigate("/my-guidance-report");
    } else if (key === "Work") {
      navigate("/work-diary");
    } else {
      navigate("/my-study");
    }
  };
  useEffect(() => {
    if (location.pathname === "/dashboard") {
      setSelectedMenuItem("Overview");
    } else if (location.pathname === "/cao-calculator") {
      setSelectedMenuItem("CAOCalculator");
    } else if (location.pathname === "/my-goals") {
      setSelectedMenuItem("MyGoals");
    } else if (location.pathname === "/cover-letter") {
      setSelectedMenuItem("CoverLater");
    } else if (
      location.pathname === "/self-assesment" ||
      location.pathname === "/self-assesment-test" ||
      location.pathname === "/occupation"
    ) {
      setSelectedMenuItem("SelfAssessment");
    } else if (
      location.pathname === "/educational-guidance" ||
      location.pathname === "/educational-guidance-test"
    ) {
      setSelectedMenuItem("EducationalGuidance");
    } else if (
      location.pathname === "/my-choices" ||
      location.pathname === "/my-choice-edit"
    ) {
      setSelectedMenuItem("MyChoices");
    } else if (location.pathname === "/my-guidance-report") {
      setSelectedMenuItem("ChatBot");
    } else if (location.pathname === "/work-diary") {
      setSelectedMenuItem("Work");
    } else if (location.pathname === "/my-study") {
      setSelectedMenuItem("MyStudy");
    }
  }, [location]);

  const logoutUser = async () => {
    setSubscribe(null);
    removeToken();
    clearActiveAccountView();
    document.cookie =
      "conselorToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    navigate("/");
  };

  const getActiveBackgroundColor = (itemKey) => {
    if (selectedMenuItem !== itemKey) {
      return "transparent";
    }
    switch (itemKey) {
      case "Overview":
        return "#F5F5F5";
      case "CAOCalculator":
        return "#91DBC6";
      case "MyGoals":
        return "#e06eb1";
      case "CoverLater":
        return "#DBAC0E";
      case "SelfAssessment":
        return "#6895D9";
      case "MyStudy":
        return "#f04f62";
      case "MyChoices":
        return "#BB9BE0";
      case "EducationalGuidance":
        return "#f0884d";
      case "ChatBot":
        return "#7C8791";
      case "Work":
        return "#5DC889";
      default:
        return "transparent";
    }
  };

  return (
    <>
      {screenSize.width > "748" ? (
        <Layout
          style={{
            height: "100vh",
            width: "100%",
            minHeight: "100vh",
            background: "#F8FAFC",
            overflow: "auto",
            position: "sticky",
            top: 0,
          }}
        >
          <Sider className="backgroundColorSidebar">
            <div className="logoStyle my-2">
              <img src={mycareer} alt="cyberLegendLogo" style={{ width: "70%", height: "auto", objectFit: "contain" }} />
            </div>
            <div className="selectTextMain">
              <Menu
                selectedKeys={selectedMenuItem}
                mode="inline"
                className="sideBarStyle"
                onClick={(e) => {
                  componentsSwtich(e.key);
                }}
              >
                <Menu.Item
                  key="Overview"
                  icon={
                    <HomeSvg
                      fill={
                        selectedMenuItem === "Overview" ? "#1476B7" : "#BDBDBD"
                      }
                    />
                  }
                  style={{
                    background: getActiveBackgroundColor("Overview"),
                    borderRadius: selectedMenuItem === "Overview" ? "10px" : "0px",
                  }}
                >
                  <span className="textStyling" style={{ color: selectedMenuItem === "Overview" ? "#1476B7" : "#737373" }}>
                    Overview{" "}
                    {selectedMenuItem === "Overview" ? (
                      <span> &nbsp;&nbsp;&#x25cf; </span>
                    ) : null}
                  </span>
                </Menu.Item>
                <Menu.Item
                  key="CAOCalculator"
                  icon={
                    <CalculatorSvg
                      fill={
                        selectedMenuItem === "CAOCalculator"
                          ? "#1476B7"
                          : "#BDBDBD"
                      }
                    />
                  }
                  style={{
                    background: getActiveBackgroundColor("CAOCalculator"),
                    borderRadius: selectedMenuItem === "CAOCalculator" ? "10px" : "0px",
                  }}
                >
                  <span className="textStyling" style={{ color: selectedMenuItem === "CAOCalculator" ? "#ebeced" : "#737373" }}>
                    My CAO Calculator{" "}
                    {selectedMenuItem === "CAOCalculator" ? (
                      <span> &nbsp;&nbsp;&#x25cf; </span>
                    ) : null}
                  </span>
                </Menu.Item>
                <Menu.Item
                  key="MyGoals"
                  icon={
                    <GoalSvg
                      fill={
                        selectedMenuItem === "MyGoals" ? "#1476B7" : "#BDBDBD"
                      }
                    />
                  }
                  style={{
                    background: getActiveBackgroundColor("MyGoals"),
                    borderRadius: selectedMenuItem === "MyGoals" ? "10px" : "0px",
                  }}
                >
                  <span
                    className="textStyling"
                    style={{
                      color: selectedMenuItem === "MyGoals" ? "#ebeced" : "#737373",
                    }}
                  >
                    My Goals{" "}
                    {selectedMenuItem === "MyGoals" ? (
                      <span> &nbsp;&nbsp;&#x25cf; </span>
                    ) : null}
                  </span>
                </Menu.Item>
                <Menu.Item
                  key="CoverLater"
                  icon={
                    <ProfileSvg
                      fill={
                        selectedMenuItem === "CoverLater"
                          ? "#1476B7"
                          : "#BDBDBD"
                      }
                    />
                  }
                  style={{
                    background: getActiveBackgroundColor("CoverLater"),
                    borderRadius: selectedMenuItem === "CoverLater" ? "10px" : "0px",
                  }}
                >
                  <span className="textStyling" style={{ color: selectedMenuItem === "CoverLater" ? "#ebeced" : "#737373" }}>
                    My CV{" "}
                    {selectedMenuItem === "CoverLater" ? (
                      <span> &nbsp;&nbsp;&#x25cf; </span>
                    ) : null}
                  </span>
                </Menu.Item>
                <Menu.Item
                  key="SelfAssessment"
                  icon={
                    <AssesmentSvg
                      fill={
                        selectedMenuItem === "SelfAssessment"
                          ? "#1476B7"
                          : "#BDBDBD"
                      }
                    />
                  }
                  style={{
                    background: getActiveBackgroundColor("SelfAssessment"),
                    borderRadius: selectedMenuItem === "SelfAssessment" ? "10px" : "0px",
                  }}
                >
                  <span className="textStyling" style={{ color: selectedMenuItem === "SelfAssessment" ? "#ebeced" : "#737373" }}>
                    My Self Assessment{" "}
                    {selectedMenuItem === "SelfAssessment" ? (
                      <span> &nbsp;&nbsp;&#x25cf; </span>
                    ) : null}
                  </span>
                </Menu.Item>
                <Menu.Item
                  key="MyStudy"
                  className="myStudyMenuItem"
                  icon={
                    <StudySvg
                      fill={
                        selectedMenuItem === "MyStudy" ? "#1476B7" : "#BDBDBD"
                      }
                    />
                  }
                  style={{
                    background: getActiveBackgroundColor("MyStudy"),
                    borderRadius: selectedMenuItem === "MyStudy" ? "10px" : "0px",
                  }}
                >
                  <span className="textStyling" style={{ color: selectedMenuItem === "MyStudy" ? "#ebeced" : "#737373" }}>
                    My Study{" "}
                    {selectedMenuItem === "MyStudy" ? (
                      <span> &nbsp;&nbsp;&#x25cf; </span>
                    ) : null}
                  </span>
                </Menu.Item>
                <Menu.Item
                  key="MyChoices"
                  icon={
                    <ChoicesSvg
                      fill={
                        selectedMenuItem === "MyChoices" ? "#1476B7" : "#BDBDBD"
                      }
                    />
                  }
                  style={{
                    background: getActiveBackgroundColor("MyChoices"),
                    borderRadius: selectedMenuItem === "MyChoices" ? "10px" : "0px",
                  }}
                >
                  <span className="textStyling" style={{ color: selectedMenuItem === "MyChoices" ? "#ebeced" : "#737373" }}>
                    My Choices{" "}
                    {selectedMenuItem === "MyChoices" ? (
                      <span> &nbsp;&nbsp;&#x25cf; </span>
                    ) : null}
                  </span>
                </Menu.Item>
                <Menu.Item
                  key="EducationalGuidance"
                  icon={
                    <EducationalSvg
                      fill={
                        selectedMenuItem === "EducationalGuidance"
                          ? "#1476B7"
                          : "#BDBDBD"
                      }
                    />
                  }
                  style={{
                    background: getActiveBackgroundColor("EducationalGuidance"),
                    borderRadius: selectedMenuItem === "EducationalGuidance" ? "10px" : "0px",
                  }}
                >
                  <span className="textStyling" style={{ color: selectedMenuItem === "EducationalGuidance" ? "#ebeced" : "#737373" }}>
                    My Educational Guidance
                    {selectedMenuItem === "EducationalGuidance" ? (
                      <span> &nbsp;&#x25cf; </span>
                    ) : null}
                  </span>
                </Menu.Item>
                <Menu.Item
                  key="ChatBot"
                  icon={
                    <ReportIcon
                      fill={
                        selectedMenuItem === "ChatBot" ? "#1476B7" : "#BDBDBD"
                      }
                    />
                  }
                  style={{
                    background: getActiveBackgroundColor("ChatBot"),
                    borderRadius: selectedMenuItem === "ChatBot" ? "10px" : "0px",
                  }}
                >
                  <span className="textStyling" style={{ color: selectedMenuItem === "ChatBot" ? "#ebeced" : "#737373" }}>
                    My Report (AI)
                    {selectedMenuItem === "ChatBot" ? (
                      <span> &nbsp;&#x25cf; </span>
                    ) : null}
                  </span>
                </Menu.Item>
                <Menu.Item
                  key="Work"
                  icon={
                    <WorkDiaryIcon
                      fill={selectedMenuItem === "Work" ? "#1476B7" : "#BDBDBD"}
                    />
                  }
                  style={{
                    background: getActiveBackgroundColor("Work"),
                    borderRadius: selectedMenuItem === "Work" ? "10px" : "0px",
                  }}
                >
                  <span className="textStyling" style={{ color: selectedMenuItem === "Work" ? "#ebeced" : "#737373" }}>
                    My Work Diary
                    {selectedMenuItem === "Work" ? (
                      <span> &nbsp;&#x25cf; </span>
                    ) : null}
                  </span>
                </Menu.Item>
              </Menu>
              {/* 
              <div className="p-4 flex justify-center items-center">
                <AnalogClock />
              </div> */}
              <p
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  padding: "8px 12px",

                  borderRadius: "4px",
                  borderImage:
                    "linear-gradient(90deg, #888, #666, #444, #222) 1",
                  boxShadow: "0px 2px 6px rgba(0, 0, 0, 0.1)",
                  background: "#F5F5F5", // Light gray background to match sidebar
                  color: "#444", // Dark gray text for readability
                  margin: "10px",
                  textAlign: "left",
                  display: "block",
                  width: "auto",
                }}
              >
                Subscription Ends: {userDatas?.current_period_end || "NA" } 
              </p>

              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  marginTop: 30,
                }}
              >
                <MyCareerGuidanceButton
                  label="Logout"
                  className="logoutButton mg-logout-type"
                  type="primary"
                  htmlType="button"
                  onClick={logoutUser}
                  icon={
                    <Image
                      preview={false}
                      src={logout}
                      width={20}
                      style={{ paddingRight: 4 }}
                    />
                  }
                />
              </div>
              {userData.is_free_trial && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    marginTop: 10,
                  }}
                >
                  <MyCareerGuidanceButton
                    label="Demo Video"
                    className="logoutButton"
                    type="primary"
                    htmlType="button"
                    onClick={() => setIsDemoVideoModalOpen(true)}
                    icon={<PlayCircleOutlined style={{ fontSize: "18px", paddingRight: 4 }} />}
                  />
                </div>
              )}
            </div>
          </Sider>
          <Layout className="site-layout">
            <Header
              className="Navbar"
              style={{
                position: "sticky",
                top: 0,
                zIndex: 1,
              }}
            >
              <div className="navtext">
                <p className="nav-text">
                  Hello <strong>{userData.full_name}</strong>, welcome back!
                </p>
              </div>
              <div className="img" onClick={() => showModal()}>
                <div className="imgcard">
                  <img src={userData.profile_image} className="cardprofile" />
                  <div className="cardtext">
                    <p className="name" style={{ height: 20, color: "white" }}>
                      {userData.full_name}
                    </p>
                    <p className="email">{userData.email}</p>
                  </div>
                </div>
              </div>
            </Header>
            <Content className="marginContent" style={{ overflow: "auto" }}>
              <div className="site-layout-background mg-app-content">
                <AppTypography>
                {currentUrl === "/dashboard" && React.isValidElement(children)
                  ? React.cloneElement(children, { isFreeTrial: userData.is_free_trial })
                  : children}
                </AppTypography>
              </div>
            </Content>
            <Modal
              className="modalStyleClass2 mg-app-content"
              width={800}
              bodyStyle={{
                background: "none",
                display: "flex",
                justifyContent: "center",
              }}
              open={isModalOpen}
              footer={[]}
              title={
                <div style={{ display: "flex", alignItems: "center" }}>
                  <Title
                    level={3}
                    style={{
                      marginLeft: "10px",
                      marginBottom: "0px",
                      textAlign: "center",
                      width: "100%",
                      color: "#1476b7",
                    }}
                  >
                    My Profile
                  </Title>
                  <img
                    onClick={handleEditClick}
                    style={{ cursor: "pointer" }}
                    src={edit}
                    alt=""
                  />
                </div>
              }
              visible={true}
              onCancel={handleCancel}
              closable={false}
            >
              <div className="modalInnerStyle">
                <div style={{ alignSelf: "center", textAlign: "center" }}>
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <div style={{ position: "relative" }}>
                      <label htmlFor="fileUpload">
                        <Popover
                          content="Edit"
                          placement="bottomRight"
                          trigger="hover"
                          overlayInnerStyle={{
                            display: "flex",
                            justifyContent: "center",
                          }}
                        >
                          <div
                            style={{
                              position: "absolute",
                              top: "80%",
                              left: "80%",
                              transform: "translate(-50%, -50%)",
                              zIndex: 1,
                              cursor: "pointer",
                            }}
                          >
                            <img
                              src={editwhite}
                              alt="Edit"
                              style={{ width: "24px", height: "24px" }}
                            />
                          </div>
                        </Popover>
                      </label>
                      {editMode && (
                        <input
                          type="file"
                          id="fileUpload"
                          style={{ display: "none" }}
                          onChange={handleImageChange}
                        />
                      )}

                      <img
                        src={userData.profile_image}
                        alt="Profile"
                        className="cardprofile"
                        style={{
                          borderRadius: "50%",
                          width: "100px",
                          height: "100px",
                        }}
                      />

                      <div
                        style={{
                          position: "absolute",
                          top: "0",
                          left: "0",
                          backgroundColor: "rgba(0, 0, 255, 0.3)",
                          width: "100%",
                          height: "100%",
                          borderRadius: "50%",
                        }}
                      ></div>
                    </div>
                  </div>
                  <Row gutter={[16, 16]} justify="center" className="mt-4">
                    <Col xs={24}>
                      <div className="text-sm text-gray-600">School year</div>
                      <div className="text-base font-medium text-gray-800">{userData.school_year_label || schoolYearLabel(userData.school_year)}</div>
                    </Col>
                    <Col xs={24} md={12}>
                      <Input
                        value={userData.full_name}
                        name="full_name"
                        onChange={(e) => handleChange(e)}
                        prefix={
                          <img
                            src={profileInput}
                            style={{ marginRight: "15px" }}
                            alt=""
                          />
                        }
                        disabled={!editMode}
                        style={{ padding: "15px 10px" }}
                        placeholder="Full Name"
                      />
                    </Col>
                    <Col xs={24} md={12}>
                      <Input
                        value={userData.email}
                        name="email"
                        onChange={(e) => handleChange(e)}
                        prefix={
                          <img
                            src={adthe}
                            style={{ marginRight: "15px" }}
                            alt=""
                          />
                        }
                        disabled={!editMode}
                        style={{ padding: "15px 10px" }}
                        placeholder="Email"
                      />
                    </Col>
                    <Col xs={24} md={12}>
                      <Input.Password
                        name="new_password"
                        type={showPassword ? "text" : "password"} // Show/hide password based on state
                        onChange={(e) => handleChange(e)}
                        prefix={
                          <Space>
                            <img
                              src={pass}
                              style={{ marginRight: "15px" }}
                              alt=""
                            />
                          </Space>
                        }
                        disabled={!editMode}
                        style={{ padding: "15px 10px" }}
                        placeholder="***************"
                      />
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item
                        name="school"
                        rules={[
                          { required: true, message: "Please Select School!" },
                        ]}
                      >
                        <Select
                          placeholder={"School"}
                          options={schools}
                          name="school"
                          className="inputSelectFieldStyle profilestyle"
                          onChange={handleSelect}
                          bordered={false}
                          disabled={!editMode}
                          defaultValue={userData?.school}
                          suffixIcon={
                            <Image
                              preview={false}
                              src={dropdownIcon}
                              width={15}
                              style={{ marginRight: 10 }}
                            />
                          }
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={24}>
                      <Input
                        value={userData.number}
                        name="number"
                        onChange={(e) => handleChange(e)}
                        disabled={!editMode}
                        style={{ padding: "15px 10px" }}
                        placeholder="Phone Number"
                        prefix={
                          <img
                            src={phoneIcon}
                            style={{ marginRight: "15px", width: "19px" }}
                            alt=""
                          />
                        }
                      />
                    </Col>
                  </Row>

                  <div
                    className="mt-5"
                    style={{ display: "flex", justifyContent: "center" }}
                  >
                    <MyCareerGuidanceButton
                      label="Update"
                      className="takebutton"
                      type="button"
                      htmlType="button"
                      loading={loading2}
                      onClick={handleUpdate}
                    />
                    <MyCareerGuidanceButton
                      label="Cancel"
                      className="viewResultButton"
                      type="button"
                      htmlType="button"
                      onClick={handleCancel}
                    />
                  </div>
                </div>
              </div>
            </Modal>
          </Layout>
        </Layout>
      ) : (
        <Layout
          style={{
            height: "100%",
            width: "100%",
            minHeight: "100vh",
            background: "#F8FAFC",
          }}
        >
          <Drawer
            placement={placement}
            onClose={onClose}
            open={open}
            key={placement}
            rootClassName="mgMobileDrawer"
          >
            {/* <img
              src={myCareer}
              style={{ position: "absolute", zIndex: "0", width: "60px", height: "30px", marginTop: "10px", marginLeft: "10px" }}
              className="drawerIcon"
              alt="cyberLegendLogo"
              width="100%"
          
            /> */}
            <Menu
              selectedKeys={selectedMenuItem}
              mode="inline"
              className=""
              onClick={(e) => {
                componentsSwtich(e.key);
              }}
            >
              <Menu.Item
                key="Overview"
                onClick={() => {
                  // Handled by Menu.onClick
                  onClose(); // Close the Drawer
                }}
              >
                <span className="textStyling">
                  Overview{" "}
                  {selectedMenuItem === "Overview" ? (
                    <span> &nbsp;&nbsp;&#x25cf; </span>
                  ) : null}
                </span>
              </Menu.Item>
              <Menu.Item
                key="CAOCalculator"
                onClick={() => {
                  componentsSwtich("CAOCalculator"); // You can keep this line if needed
                  onClose(); // Close the Drawer
                }}
              >
                <span className="textStyling">
                  CAO Calculator{" "}
                  {selectedMenuItem === "CAOCalculator" ? (
                    <span> &nbsp;&nbsp;&#x25cf; </span>
                  ) : null}
                </span>
              </Menu.Item>

              <Menu.Item
                key="MyGoals"
                onClick={() => {
                  componentsSwtich("MyGoals"); // You can keep this line if needed
                  onClose(); // Close the Drawer
                }}
              >
                <span className="textStyling">
                  My Goals{" "}
                  {selectedMenuItem === "MyGoals" ? (
                    <span> &nbsp;&nbsp;&#x25cf; </span>
                  ) : null}
                </span>
              </Menu.Item>
              <Menu.Item
                key="CoverLater"
                onClick={() => {
                  componentsSwtich("CoverLater"); // You can keep this line if needed
                  onClose(); // Close the Drawer
                }}
              >
                <span className="textStyling">
                  My CV{" "}
                  {selectedMenuItem === "CoverLater" ? (
                    <span> &nbsp;&nbsp;&#x25cf; </span>
                  ) : null}
                </span>
              </Menu.Item>
              <Menu.Item
                key="SelfAssessment"
                onClick={() => {
                  componentsSwtich("SelfAssessment"); // You can keep this line if needed
                  onClose(); // Close the Drawer
                }}
              >
                <span className="textStyling">
                  My Self Assessment{" "}
                  {selectedMenuItem === "SelfAssessment" ? (
                    <span> &nbsp;&nbsp;&#x25cf; </span>
                  ) : null}
                </span>
              </Menu.Item>
              <Menu.Item
                key="MyStudy"
                className="myStudyMenuItem"
                onClick={() => {
                  componentsSwtich("MyStudy"); // You can keep this line if needed
                  onClose(); // Close the Drawer
                }}
              >
                <span className="textStyling">
                  My Study{" "}
                  {selectedMenuItem === "MyStudy" ? (
                    <span> &nbsp;&nbsp;&#x25cf; </span>
                  ) : null}
                </span>
              </Menu.Item>
              <Menu.Item
                key="MyChoices"
                onClick={() => {
                  componentsSwtich("MyChoices"); // You can keep this line if needed
                  onClose(); // Close the Drawer
                }}
              >
                <span className="textStyling">
                  My Choices{" "}
                  {selectedMenuItem === "MyChoices" ? (
                    <span> &nbsp;&nbsp;&#x25cf; </span>
                  ) : null}
                </span>
              </Menu.Item>
              <Menu.Item
                key="EducationalGuidance"
                onClick={() => {
                  componentsSwtich("EducationalGuidance"); // You can keep this line if needed
                  onClose(); // Close the Drawer
                }}
              >
                <span className="textStyling">
                  My Educational Guidance
                  {selectedMenuItem === "EducationalGuidance" ? (
                    <span> &nbsp;&#x25cf; </span>
                  ) : null}
                </span>
              </Menu.Item>
              <Menu.Item
                key="ChatBot"
                onClick={() => {
                  componentsSwtich("ChatBot");
                  onClose();
                }}
              >
                <span className="textStyling">
                  My Report (AI)
                  {selectedMenuItem === "ChatBot" ? (
                    <span> &nbsp;&#x25cf; </span>
                  ) : null}
                </span>
              </Menu.Item>
              <Menu.Item
                key="Work"
                onClick={() => {
                  componentsSwtich("Work");
                  onClose();
                }}
              >
                <span className="textStyling">
                  My Work Diary
                  {selectedMenuItem === "Work" ? (
                    <span> &nbsp;&#x25cf; </span>
                  ) : null}
                </span>
              </Menu.Item>
            </Menu>
            <p
              className="mgDrawerSubscription"
              style={{
                fontSize: "12px",
                fontWeight: "600",
                padding: "8px 12px",
                borderRadius: "4px",
                borderImage:
                  "linear-gradient(90deg, #888, #666, #444, #222) 1",
                boxShadow: "0px 2px 6px rgba(0, 0, 0, 0.1)",
                background: "#F5F5F5",
                color: "#444",
                margin: "10px",
                textAlign: "left",
                display: "block",
                width: "auto",
              }}
            >
              Subscription Ends: {userDatas?.current_period_end || "NA"}
            </p>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginTop: 30,
              }}
              className="careerBtnDiv"
            >
              <MyCareerGuidanceButton
                label="Logout"
                className="mobLogoutBtn mg-logout-type"
                type="primary"
                htmlType="button"
                onClick={logoutUser}
              />
            </div>
            {userData.is_free_trial && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  marginTop: 10,
                }}
                className="careerBtnDiv"
              >
                <MyCareerGuidanceButton
                  label="Demo Video"
                  className="mobLogoutBtn"
                  type="primary"
                  htmlType="button"
                  onClick={() => setIsDemoVideoModalOpen(true)}
                />
              </div>
            )}
          </Drawer>

          <Layout className="site-layout">
            <Header className="Navbar">
              <div className="menuIconSidebarHide " onClick={showDrawer}>
                <MenuOutlined />
              </div>
              <div
                className={`logoStyle mt-3 ${
                  isSidebarOpen ? "sidebarOpen" : ""
                }`}
                style={{
                  width: "200px",
                  marginRight: !isSidebarOpen ? "-1rem" : "0",
                }}
              >
                <img src={myCareer} alt="cyberLegendLogo" style={{ width: "50%", height: "auto", objectFit: "contain" }} />
              </div>

              <div
                style={{ width: "209px" }}
                className="img"
                onClick={() => showModal()}
              >
                <div className="imgcard" style={{ width: "100%" }}>
                  <img src={userData.profile_image} className="cardprofile" />
                  <div className="cardtext">
                    <p className="name" style={{ height: 20, color: "white" }}>
                      {userData.full_name}
                    </p>
                    <p className="email">{userData.email}</p>
                  </div>
                </div>
              </div>
            </Header>
            <Content className="marginContent">
              <div className="site-layout-background mg-app-content">
                <AppTypography>
                {currentUrl === "/dashboard" && React.isValidElement(children)
                  ? React.cloneElement(children, { isFreeTrial: userData.is_free_trial })
                  : children}
                </AppTypography>
              </div>
            </Content>

            <Modal
              className="modalStyleClass2 mg-app-content"
              width={800}
              bodyStyle={{
                background: "none",
                display: "flex",
                justifyContent: "center",
              }}
              open={isModalOpen}
              footer={[]}
              title={
                <div style={{ display: "flex", alignItems: "center" }}>
                  <Title
                    level={3}
                    style={{
                      marginLeft: "10px",
                      marginBottom: "0px",
                      textAlign: "center",
                      width: "100%",
                      color: "#1476b7",
                    }}
                  >
                    My Profile
                  </Title>
                  <img
                    onClick={handleEditClick}
                    style={{ cursor: "pointer" }}
                    src={edit}
                    alt=""
                  />
                </div>
              }
              visible={true}
              onCancel={handleCancel}
              closable={false}
            >
              <div className="modalInnerStyle">
                <div style={{ alignSelf: "center", textAlign: "center" }}>
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <div style={{ position: "relative" }}>
                      <label htmlFor="fileUpload">
                        <Popover
                          content="Edit"
                          placement="bottomRight"
                          trigger="hover"
                          overlayInnerStyle={{
                            display: "flex",
                            justifyContent: "center",
                          }}
                        >
                          <div
                            style={{
                              position: "absolute",
                              top: "80%",
                              left: "80%",
                              transform: "translate(-50%, -50%)",
                              zIndex: 1,
                              cursor: "pointer",
                            }}
                          >
                            <img
                              src={editwhite}
                              alt="Edit"
                              style={{ width: "24px", height: "24px" }}
                            />
                          </div>
                        </Popover>
                      </label>
                      {editMode && (
                        <input
                          type="file"
                          id="fileUpload"
                          style={{ display: "none" }}
                          onChange={handleImageChange}
                        />
                      )}

                      <img
                        src={userData.profile_image}
                        alt="Profile"
                        className="cardprofile"
                        style={{
                          borderRadius: "50%",
                          width: "100px",
                          height: "100px",
                          cursor: "pointer",
                        }}
                      />

                      <div
                        style={{
                          position: "absolute",
                          top: "0",
                          left: "0",
                          backgroundColor: "rgba(0, 0, 255, 0.3)",
                          width: "100%",
                          height: "100%",
                          borderRadius: "50%",
                        }}
                      ></div>
                    </div>
                  </div>
                  <Row gutter={[16, 16]} justify="center" className="mt-4">
                    <Col xs={24}>
                      <div className="text-sm text-gray-600">School year</div>
                      <div className="text-base font-medium text-gray-800">{userData.school_year_label || schoolYearLabel(userData.school_year)}</div>
                    </Col>
                    <Col xs={24} md={12}>
                      <Input
                        value={userData.full_name}
                        name="full_name"
                        onChange={(e) => handleChange(e)}
                        prefix={
                          <img
                            src={profileInput}
                            style={{ marginRight: "15px" }}
                            alt=""
                          />
                        }
                        disabled={!editMode}
                        style={{ padding: "15px 10px" }}
                        placeholder="Full Name"
                      />
                    </Col>
                    <Col xs={24} md={12}>
                      <Input
                        value={userData.email}
                        name="email"
                        onChange={(e) => handleChange(e)}
                        prefix={
                          <img
                            src={adthe}
                            style={{ marginRight: "15px" }}
                            alt=""
                          />
                        }
                        disabled={!editMode}
                        style={{ padding: "15px 10px" }}
                        placeholder="Email"
                      />
                    </Col>
                    <Col xs={24} md={12}>
                      <Input
                        name="password"
                        type="password"
                        prefix={
                          <img
                            src={pass}
                            style={{ marginRight: "15px" }}
                            alt=""
                          />
                        }
                        disabled={true}
                        style={{ padding: "15px 10px" }}
                        placeholder="***************"
                      />
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item
                        name="school"
                        rules={[
                          { required: true, message: "Please Select School!" },
                        ]}
                      >
                        <Select
                          placeholder={"School"}
                          options={schools}
                          name="school"
                          className="inputSelectFieldStyle"
                          onChange={handleSelect}
                          bordered={false}
                          disabled={!editMode}
                          defaultValue={userData?.school}
                          suffixIcon={
                            <Image
                              preview={false}
                              src={dropdownIcon}
                              width={15}
                              style={{ marginRight: 10 }}
                            />
                          }
                        />
                      </Form.Item>
                      <Col xs={24} md={24} style={{ paddingLeft: "0px" }}>
                        <Input
                          value={userData.number}
                          name="number"
                          onChange={(e) => handleChange(e)}
                          disabled={!editMode}
                          style={{ padding: "15px 10px" }}
                          placeholder="Phone Number"
                          prefix={
                            <img
                              src={phoneIcon}
                              style={{ marginRight: "15px", width: "18px" }}
                              alt=""
                            />
                          }
                        />
                      </Col>
                    </Col>
                  </Row>

                  <div
                    className="mt-5"
                    style={{ display: "flex", justifyContent: "center" }}
                  >
                    <MyCareerGuidanceButton
                      label="Update"
                      className="takebutton"
                      type="button"
                      htmlType="button"
                      loading={loading2}
                      onClick={handleUpdate}
                    />
                    <MyCareerGuidanceButton
                      label="Cancel"
                      className="viewResultButton"
                      type="button"
                      htmlType="button"
                      onClick={handleCancel}
                    />
                  </div>
                </div>
              </div>
            </Modal>
          </Layout>
        </Layout>
      )}

      {/* Floating Demo Video Button — only visible during free trial */}
      {userData.is_free_trial && showFloatingButton && !isFloatingButtonDismissed && (
        <div 
          className="fixed bottom-6 right-6 z-[2000] flex items-center bg-[#1476B7] text-white rounded-full shadow-2xl transition-all duration-500 hover:scale-105"
          style={{ padding: '2px' }}
        >
          <div 
            className="flex items-center cursor-pointer py-2 px-4 hover:bg-[#10629a] rounded-l-full transition-colors"
            onClick={() => setIsDemoVideoModalOpen(true)}
          >
            <PlayCircleOutlined className="text-xl mr-2" />
            <span className="font-semibold whitespace-nowrap">Watch Demo Video</span>
          </div>
          <div 
            className="flex items-center justify-center cursor-pointer p-2 hover:bg-[#10629a] rounded-r-full border-l border-white/20 transition-colors"
            onClick={() => setIsFloatingButtonDismissed(true)}
            title="Dismiss"
          >
            <CloseOutlined className="text-sm" />
          </div>
        </div>
      )}

      <DemoVideoModal
        open={isDemoVideoModalOpen}
        onClose={() => setIsDemoVideoModalOpen(false)}
        apiUrl={API_URL.STUDENT_DEMO_VIDEO}
      />
    </>
  );
};

export default Sidebar;
