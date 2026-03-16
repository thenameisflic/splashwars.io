import { h, Component } from "preact";
import { connect } from "preact-redux";
import MedalsComponent from "../Components/Medals/Medals";
import { State as AuthState } from "../Store/Reducers/Auth";
import { ClientLoginStatus } from "../../../../shared/enums";

const mapStateToProps = () => ({ auth }: { auth: AuthState }) => ({
  medalIds:
    auth.status !== ClientLoginStatus.UNKNOWN ? auth.user.medals || [] : []
});

export default connect(mapStateToProps)(MedalsComponent as any);
