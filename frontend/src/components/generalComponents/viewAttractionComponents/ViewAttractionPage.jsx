import React, {useEffect, useState} from 'react';
import { useLocation, useNavigate } from "react-router-dom";
import {
    CenterBoxSx,
    DivStyle, TitleTypoSx,
    RightBoxSx, TypoSx,
    LogoTextSx, BackButtonSx,
    NavbarBoxSx,
    NavbarCenterSx,
    NavButtonSx,
    SignInButtonSx, LeftBoxSx, ImageStyle
} from "./ViewAttractionPage.styles";
import {Button, Box, Typography, ListItem, ListItemText, Divider, List} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import axios from "axios";
import dayjs from "dayjs";

const ViewAttractionPage = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [open, setOpen] = useState(false);
    const [severity, setSeverity] = useState("")
    const [message, setMessage] = useState("");
    const handleCloseSnackbar = () => {
        setOpen(false);
    };

    const handleNavClick = (label) => {
        const routeMap = {
            "Obiective Turistice": "/",
            "Clasament": "/leaderboard"
        };

        const targetRoute = routeMap[label];
        if (targetRoute) {
            navigate(`${targetRoute}`);
        }
    };
    const handleNavLogin = () => {
        navigate('/login');
    };

    const [photo, setPhoto] = useState(null);
    const [audio, setAudio] = useState(null);

    const [reviewsAll, setReviewsAll] = useState([]);

    useEffect(() => {
        setPhoto(location.state.photo);
        setAudio(location.state.audio);

        const fetchData = async () => {
            const fetchReviews = async () => {
                try {
                    const response = await axios.get(`http://localhost:8080/auth/attraction/reviews`, {
                        params: {
                            attractionId: location.state.id,
                        },
                        headers: {
                            "content-type": "application/json"
                        }
                    });
                    setReviewsAll(response.data);
                } catch (error) {
                    setOpen(true);
                    setSeverity("error");
                    setMessage("Eroare la încărcarea recenziilor: ", error.message);
                }
            };

            await fetchReviews();
        };

        fetchData();
    }, [location.state]);

    const getPhotoPreview = () => {
        if (!photo) return null;

        if (typeof photo === 'string') {
            return `data:image/jpeg;base64,${photo}`;
        }

        return URL.createObjectURL(photo);
    };
    const getAudioPreview = () => {
        if (!audio) return null;

        if (typeof audio === 'string') {
            return `data:audio/mpeg;base64,${audio}`;
        }

        return URL.createObjectURL(audio);
    };

    const handleBack = () => {
        navigate(`/`);
    };

    const [offer, setOffer] = useState(null);

    useEffect(() => {
        if(location.state.hasOffer){
            axios.get(`http://localhost:8080/auth/findById_objective/${location.state.id}`, {
                headers: {
                    "content-type": "application/json"
                }
            }).then((response) => {
                setOffer(response.data);
            }).catch((error) => {
                setOpen(true);
                setSeverity("error");
                setMessage("Eroare la găsirea ofertei.");
            });
        }
    }, [location.state]);

    return (
        <div className="viewAttractionPage" style={DivStyle}>
            <Box sx={NavbarBoxSx}>
                {/* Left: Nume */}
                <Typography sx={LogoTextSx}>TravelPoints</Typography>
                {/* Center: Nav buttons */}
                <Box sx={NavbarCenterSx}>
                    {["Obiective Turistice", "Clasament"].map((label) => {
                        const routeMap = {
                            "Obiective Turistice": "/",
                            "Clasament": "/leaderboard"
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
                <Button sx={SignInButtonSx} onClick={handleNavLogin}>Autentifică-te</Button>
            </Box>
            <Box sx={CenterBoxSx}>
                <Button sx={BackButtonSx} onClick={handleBack}>{"< Înapoi"}</Button>
                <Box sx={LeftBoxSx}>
                    <Typography sx={TitleTypoSx}>{location.state.name}</Typography>
                    <Typography sx={{...TypoSx, mb: "10px"}}>Categorie: {location.state.category}</Typography>
                    {location.state.hasOffer && offer ? (
                        <Box sx={{ display: "flex", alignItems: "center", gap: "10px", mb: "10px" }}>
                            <Typography sx={TypoSx}>Preţ: </Typography>
                            <Typography sx={{...TypoSx, textDecoration: "line-through"}}>{location.state.price} RON</Typography>
                            <Typography sx={{color: "#3E3F5B", fontSize: "20px"}}>→</Typography>
                            <Typography sx={{color: "#D32F2F", fontWeight: "bold", fontSize: "20px"}}>{offer.newPrice} RON</Typography>
                            <Typography sx={{fontSize: "14px", color: "#3E3F5B" }}>
                                (Ofertă valabilă în perioada {dayjs(offer.startDate).format("DD.MM.YYYY")} - {dayjs(offer.endDate).format("DD.MM.YYYY")})
                            </Typography>
                        </Box>
                    ) : (
                        <Typography sx={{...TypoSx, mb: "10px"}}>Preţ: {location.state.price} RON</Typography>
                    )}
                    <Typography sx={{...TypoSx, mb: "40px"}}>Locaţie: {location.state.location}</Typography>
                    <Typography sx={{...TypoSx, mb: "40px"}}>{location.state.description}</Typography>
                    <audio controls disabled={!audio}>
                        {audio && <source src={getAudioPreview()} type={audio.type} />}
                        Browserul tău nu suportă redarea audio.
                    </audio>
                </Box>
                <Box sx={RightBoxSx}>
                    {photo && (
                        <img src={getPhotoPreview()} alt={location.state.name} style={ImageStyle} />
                    )}
                    <List sx={{ width: '100%', maxWidth: 360, bgcolor: 'background.paper' }}>
                        {reviewsAll.length > 0 ? (
                            reviewsAll.map((review, index) => (
                                <React.Fragment key={index}>
                                    <ListItem alignItems="flex-start">
                                        <ListItemText
                                            primary={`Rating: ⭐ ${review.rating}`}
                                            secondary={
                                                <React.Fragment>
                                                    <Typography
                                                        component="span"
                                                        variant="body2"
                                                        sx={{ color: 'text.primary', display: 'inline' }}
                                                    >
                                                        {review.username} {/* Display user's name */}
                                                    </Typography>
                                                    {` — ${review.comment}`}
                                                </React.Fragment>
                                            }
                                        />
                                    </ListItem>
                                    {index < reviewsAll.length - 1 && <Divider variant="inset" component="li" />}
                                </React.Fragment>
                            ))
                        ) : (
                            <Typography sx={{ m: 2 }} color="text.secondary">
                                Nu există recenzii pentru această atracție.
                            </Typography>
                        )}
                    </List>
                </Box>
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

export default ViewAttractionPage;
