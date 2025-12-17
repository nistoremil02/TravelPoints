import React, {useCallback, useEffect, useRef, useState} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {
    ButtonSx,
    CenterBoxSx, ChooseButtonSx, DisabledTextFieldSx,
    DivStyle, DownBoxSx, ImageBoxSx, ImageStyle,
    LeftBoxSx,
    LogoTextSx,
    NavbarBoxSx,
    NavbarCenterSx,
    NavButtonSx, RightBoxSx,
    SignInButtonSx,
    TextFieldSx,
    TitleTypoSx, BackButtonSx
} from "./UpdateAttractionPage.styles";
import {Box, Button, TextField, Typography} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import axios from "axios";

function base64StringToBlob(base64, mimeType) {
    const byteCharacters = atob(base64);
    const byteArrays = [];

    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
        const slice = byteCharacters.slice(offset, offset + 512);

        const byteNumbers = new Array(slice.length);
        for (let i = 0; i < slice.length; i++) {
            byteNumbers[i] = slice.charCodeAt(i);
        }

        const byteArray = new Uint8Array(byteNumbers);
        byteArrays.push(byteArray);
    }

    return new Blob(byteArrays, { type: mimeType });
}

const UpdateAttractionPage = () => {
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
            navigate(`${targetRoute}?id=${loggedInUserId}`, { state: location.state.person });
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

    const [description, setDescription] = useState("");
    const [photo, setPhoto] = useState(null);
    const [audio, setAudio] = useState(null);
    const [category, setCategory] = useState("");
    const [price, setPrice] = useState(0);

    useEffect(() => {
        setDescription(location.state.attraction.description);
        setCategory(location.state.attraction.category);
        setPrice(location.state.attraction.price);
        setPhoto(location.state.attraction.photo);
        setAudio(location.state.attraction.audio);
    }, [location.state]);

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
    const getPhotoPreview = () => {
        if (!photo) return null;

        if (typeof photo === 'string') {
            return `data:image/jpeg;base64,${photo}`;
        }

        return URL.createObjectURL(photo);
    }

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
    const getAudioPreview = () => {
        if (!audio) return null;

        if (typeof audio === 'string') {
            return `data:audio/mpeg;base64,${audio}`;
        }

        return URL.createObjectURL(audio);
    };

    const handleUpdate = async () => {
        if (description === "" || photo === null || audio === null || category === "" || price === "") {
            setOpen(true);
            setSeverity("warning");
            setMessage("Toate câmpurile sunt obligatorii.");
        } else {
            const info = {
                name: location.state.attraction.name,
                description: description,
                location: location.state.attraction.location,
                category: category,
                price: price
            }
            const formData = new FormData();
            formData.append("info", new Blob([JSON.stringify(info)], { type: "application/json" }));

            if (typeof photo === "string") {
                const photoBlob = base64StringToBlob(photo, "image/jpeg"); // sau png
                formData.append("photo", photoBlob, "photo.jpg");
            } else {
                formData.append("photo", photo);
            }

            if (typeof audio === "string") {
                const audioBlob = base64StringToBlob(audio, "audio/mpeg");
                formData.append("audio", audioBlob, "audio.mp3");
            } else {
                formData.append("audio", audio);
            }

            await axios.put(`http://localhost:8080/objective/update-objective/${location.state.attraction.id}`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            }).then((response) => {
                setOpen(true);
                setSeverity("success");
                setMessage(response.data);

                setTimeout(() => {
                    navigate(`/admin?id=${loggedInUserId}`, {state: location.state.person});
                }, 1000);

            }).catch((error) => {
                setOpen(true);
                setSeverity("error");
                setMessage(error.response.data);
            });
        }
    };

    const handleBack = () => {
        navigate(`/admin?id=${loggedInUserId}`, {state: location.state.person});
    };

    return (
        <div className="updateAttractionPage" style={DivStyle}>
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
                    Actualizează obiectivul turistic
                </Typography>
                <Box sx={DownBoxSx}>
                    <Box sx={LeftBoxSx}>
                        <TextField
                            id="nameField"
                            label="Nume"
                            name="nameField"
                            disabled
                            value={location.state.attraction.name}
                            variant="outlined"
                            sx={DisabledTextFieldSx}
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
                            disabled
                            value={location.state.attraction.location}
                            variant="outlined"
                            sx={DisabledTextFieldSx}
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
                                <img src={getPhotoPreview()} alt="Niciun fișier selectat." style={ImageStyle} />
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
                            {audio && <source src={getAudioPreview()} type={audio.type} />}
                            Browserul tău nu suportă redarea audio.
                        </audio>
                    </Box>
                </Box>
                <Button sx={ButtonSx} onClick={handleUpdate}>Actualizează obiectivul</Button>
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

export default UpdateAttractionPage;