import React, {useCallback, useEffect, useRef, useState} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {
    BackButtonSx,
    ButtonSx,
    CenterBoxSx, ChooseButtonSx,
    DivStyle, DownBoxSx, ImageBoxSx, ImageStyle,
    LeftBoxSx,
    LogoTextSx,
    NavbarBoxSx,
    NavbarCenterSx,
    NavButtonSx, RightBoxSx,
    SignInButtonSx,
    TextFieldSx,
    TitleTypoSx
} from "./CreateAttractionPage.styles";
import {Box, Button, TextField, Typography} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import axios from "axios";

const CreateAttractionPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const userIdFromUrl = queryParams.get('id');
    const loggedInUserId = localStorage.getItem("adminId");

    const [open, setOpen] = useState(false);
    const [severity, setSeverity] = useState("")
    const [message, setMessage] = useState("");
    const handleCloseSnackbar = () => {
        setOpen(false);
    };

    const handleNavClick = (label) => {
        const routeMap = {
            "Obiective Turistice": "/admin",
            "Clasament": "/admin/leaderboard",
            "Statistici":"/admin/statistics"
        };

        const targetRoute = routeMap[label];
        if (targetRoute) {
            navigate(`${targetRoute}?id=${loggedInUserId}`, { state: location.state });
        }
    };
    const handleNavLogOut = useCallback(() => {
        localStorage.setItem('auth', 'false');
        localStorage.removeItem('adminId');
        localStorage.removeItem('token');
        navigate('/');
    }, [navigate]);
    useEffect(() => {
        // If the clientId in the URL doesn't match the logged-in clientId, log out
        if (!loggedInUserId || userIdFromUrl !== loggedInUserId) {
            handleNavLogOut();
        }
    }, [userIdFromUrl, loggedInUserId, handleNavLogOut]);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [locatie, setLocatie] = useState("");
    const [photo, setPhoto] = useState(null);
    const [audio, setAudio] = useState(null);
    const [category, setCategory] = useState("");
    const [price, setPrice] = useState(0);

    const fileInputRef = useRef(null);
    const handleChooseFile = () => {
        fileInputRef.current.click();
    };
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setPhoto(file);
        }
    };

    const audioInputRef = useRef(null);
    const handleChooseAudioFile = () => {
        audioInputRef.current.click();
    };
    const handleAudioFileChange = (event) => {
        const audioFile = event.target.files[0];
        if (audioFile) {
            setAudio(audioFile);
        }
    };

    const handleCreate = async () => {
        if (name === "" || description === "" || locatie === "" || photo === null || audio === null || category === "" || price === "") {
            setOpen(true);
            setSeverity("warning");
            setMessage("Toate câmpurile sunt obligatorii.");
        } else {
            const info = {
                name: name,
                description: description,
                location: locatie,
                category: category,
                price: price
            }
            const formData = new FormData();
            formData.append("info", new Blob([JSON.stringify(info)], { type: "application/json" }));
            formData.append("photo", photo);
            formData.append("audio", audio);

            await axios.post(`http://localhost:8080/objective/create-objective`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            }).then((response) => {
                setOpen(true);
                setSeverity("success");
                setMessage(response.data);

                setTimeout(() => {
                    navigate(`/admin?id=${loggedInUserId}`, {state: location.state});
                }, 1000);

            }).catch((error) => {
                setOpen(true);
                setSeverity("error");
                setMessage(error.response.data);
            });
        }
    };

    const handleBack = () => {
        navigate(`/admin?id=${loggedInUserId}`, {state: location.state});
    };

    return (
        <div className="createAttractionPage" style={DivStyle}>
            <Box sx={NavbarBoxSx}>
                {/* Left: Nume */}
                <Typography sx={LogoTextSx}>TravelPoints</Typography>
                {/* Center: Nav buttons */}
                <Box sx={NavbarCenterSx}>
                    {["Obiective Turistice", "Clasament", "Statistici"].map((label) => {
                        const routeMap = {
                            "Obiective Turistice": "/admin",
                            "Clasament": "/admin/leaderboard",
                            "Statistici":"/admin/statistics"
                        };

                        const route = routeMap[label];
                        const isActive = location.pathname === route;

                        return (
                            <Button
                                key={label}
                                sx={{
                                    ...NavButtonSx,
                                    ...(isActive && { background: "#3E3F5B" })
                                }}
                                onClick={() => handleNavClick(label)}
                            >
                                {label}
                            </Button>
                        );
                    })}
                </Box>
                {/* Right: Sign In */}
                <Button sx={SignInButtonSx} onClick={handleNavLogOut}>Deconectează-te</Button>
            </Box>
            <Box sx={CenterBoxSx}>
                <Button sx={BackButtonSx} onClick={handleBack}>{"< Înapoi"}</Button>
                <Typography sx={TitleTypoSx}>
                    Adaugă un nou obiectiv turistic
                </Typography>
                <Box sx={DownBoxSx}>
                    <Box sx={LeftBoxSx}>
                        <TextField
                            id="nameField"
                            label="Nume"
                            name="nameField"
                            required
                            value={name}
                            variant="outlined"
                            onChange={(e) => setName(e.target.value)}
                            sx={TextFieldSx}
                        />
                        <TextField
                            id="descriptionField"
                            label="Descriere"
                            name="descriptionField"
                            required
                            value={description}
                            variant="outlined"
                            onChange={(e) => setDescription(e.target.value)}
                            sx={TextFieldSx}
                        />
                        <TextField
                            id="locationField"
                            label="Locaţie"
                            name="locationField"
                            required
                            value={locatie}
                            variant="outlined"
                            onChange={(e) => setLocatie(e.target.value)}
                            sx={TextFieldSx}
                        />
                        <TextField
                            id="categoryField"
                            label="Categorie"
                            name="categoryField"
                            required
                            value={category}
                            variant="outlined"
                            onChange={(e) => setCategory(e.target.value)}
                            sx={TextFieldSx}
                        />
                        <TextField
                            id="priceField"
                            label="Preţ"
                            name="priceField"
                            required
                            value={price}
                            type="number"
                            variant="outlined"
                            inputProps={{ min: 0, step: "0.01" }}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (/^\d*\.?\d*$/.test(value) && Number(value) >= 0) {
                                    setPrice(value);
                                }
                            }}
                            sx={TextFieldSx}
                        />
                    </Box>
                    <Box sx={RightBoxSx}>
                        {/* Upload și preview imagine */}
                        <input
                            type="file"
                            accept="image/*"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            onChange={handleFileChange}
                        />
                        <Button sx={ChooseButtonSx} onClick={handleChooseFile}>Selecteză o poză</Button>
                        <Box sx={ImageBoxSx}>
                            {photo && (
                                <img src={URL.createObjectURL(photo)} alt="Niciun fișier selectat." style={ImageStyle} />
                            )}
                        </Box>
                        {/* Upload și redare audio */}
                        <input
                            type="file"
                            accept="audio/*"
                            ref={audioInputRef}
                            style={{ display: 'none' }}
                            onChange={handleAudioFileChange}
                        />
                        <Button sx={ChooseButtonSx} onClick={handleChooseAudioFile}>Selecteză un audio</Button>
                        <audio controls disabled={!audio}>
                            {audio && <source src={URL.createObjectURL(audio)} type={audio.type} />}
                            Browserul tău nu suportă redarea audio.
                        </audio>
                    </Box>
                </Box>
                <Button sx={ButtonSx} onClick={handleCreate}>Adaugă obiectivul</Button>
            </Box>
            <CustomizedSnackbars
                open={open}
                severity={severity}
                message={message}
                onClose={handleCloseSnackbar}
            />
        </div>
    );
}

export default CreateAttractionPage;