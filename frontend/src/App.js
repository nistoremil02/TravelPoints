import {CssBaseline} from "@mui/material";
import {BrowserRouter as Router, Routes, Route} from "react-router-dom";
import PrivateRoutes from "./commons/PrivateRoutes";
import LoginPage from "./components/authenticationComponents/loginComponents/LoginPage";
import RegisterPage from "./components/authenticationComponents/registerComponents/RegisterPage";
import ForgotPasswordPage from "./components/authenticationComponents/forgotPasswordComponents/ForgotPasswordPage";
import SetNewPasswordPage from "./components/authenticationComponents/setNewPasswordComponents/SetNewPasswordPage";
import AttractionPage from "./components/generalComponents/attractionComponents/AttractionPage";
import ViewAttractionPage from "./components/generalComponents/viewAttractionComponents/ViewAttractionPage";
import LeaderboardPage from "./components/generalComponents/leaderboardComponents/LeaderboardPage";
import AdminAttractionPage from "./components/adminComponents/attractionComponents/AdminAttractionPage";
import AdminViewAttractionPage from "./components/adminComponents/viewAttractionComponents/AdminViewAttractionPage";
import CreateAttractionPage from "./components/adminComponents/createAttractionComponents/CreateAttractionPage";
import UpdateAttractionPage from "./components/adminComponents/updateAttractionComponents/UpdateAttractionPage";
import AdminLeaderboardPage from "./components/adminComponents/leaderboardComponents/AdminLeaderboardPage";
import StatisticsPage from "./components/adminComponents/statistics/StatisticsPage";
import AddOfferPage from "./components/adminComponents/addOfferComponents/AddOfferPage";
import EditOfferPage from "./components/adminComponents/editOfferComponents/EditOfferPage";
import TouristAttractionPage from "./components/touristComponents/attractionComponents/TouristAttractionPage";
import TouristViewAttractionPage from "./components/touristComponents/viewAttractionComponents/TouristViewAttractionPage";
import EditReviewPage from "./components/touristComponents/reviewComponents/EditReviewPage";
import TouristLeaderboardPage from "./components/touristComponents/leaderboardComponents/TouristLeaderboardPage";
import WishlistPage from "./components/touristComponents/wishlistComponents/WishlistPage";
import WishlistViewAttractionPage from "./components/touristComponents/wishlistViewAttractionComponentes/WishlistViewAttractionPage";
import WishlistEditReviewPage from "./components/touristComponents/wishlistReviewComponents/WishlistEditReviewPage";
import NotificationsPage from "./components/touristComponents/notificationComponents/NotificationsPage";
import NearbyTouristAttractions from "./components/touristComponents/proximityService/NearbyTouristAttractions";

function App() {
    return (
        <div className="App">
            <CssBaseline />
            <Router>
                <Routes>
                    <Route path="/login" element ={<LoginPage />} />
                    <Route path="/register" element ={<RegisterPage />} />
                    <Route path="/forgotPassword" element ={<ForgotPasswordPage />} />
                    <Route path="/setNewPassword" element ={<SetNewPasswordPage />} />
                    <Route path="/" element ={<AttractionPage />} />
                    <Route path="/viewDetailsAttraction" element ={<ViewAttractionPage />} />
                    <Route path="/leaderboard" element={<LeaderboardPage />} exact/>
                    <Route element={<PrivateRoutes />}>
                        <Route path="/admin" element={<AdminAttractionPage />} exact/>
                        <Route path="/admin/viewDetailsAttraction" element={<AdminViewAttractionPage />} exact/>
                        <Route path="/admin/createAttraction" element={<CreateAttractionPage />} exact/>
                        <Route path="/admin/updateAttraction" element={<UpdateAttractionPage />} exact/>
                        <Route path="/admin/leaderboard" element={<AdminLeaderboardPage />} exact/>
                        <Route path="/admin/statistics" element={<StatisticsPage />} exact />
                        <Route path="/admin/addOffer" element={<AddOfferPage />} exact/>
                        <Route path="/admin/editOffer" element={<EditOfferPage />} exact/>
                        <Route path="/tourist" element={<TouristAttractionPage />} exact/>
                        <Route path="/tourist/viewDetailsAttraction" element={<TouristViewAttractionPage />} exact/>
                        <Route path="/tourist/viewDetailsAttraction/editReview" element={<EditReviewPage />} exact/>
                        <Route path="/tourist/leaderboard" element={<TouristLeaderboardPage />} exact/>
                        <Route path="/tourist/wishlist" element={<WishlistPage />} exact/>
                        <Route path="/tourist/wishlist/viewDetailsAttraction" element={<WishlistViewAttractionPage />} exact/>
                        <Route path="/tourist/wishlist/viewDetailsAttraction/editReview" element={<WishlistEditReviewPage />} exact/>
                        <Route path="/tourist/notifications" element={<NotificationsPage />} exact/>
                        <Route path="/tourist/nearbyAttractions" element={<NearbyTouristAttractions />} exact/>
                    </Route>
                </Routes>
            </Router>
        </div>
    );
}

export default App;
