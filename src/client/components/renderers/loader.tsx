import { Component, h } from "preact";

interface LoaderProps {
  loading: boolean;
  success: boolean;
  error: boolean;
}

interface LoaderState {}

export class Loader extends Component<LoaderProps, LoaderState> {
  render(props: LoaderProps, state: LoaderState) {
    const loadingTemplate = (
      <div class="row align-items-center">
        <img src="/assets/img/loader.svg" style="width: 24px; height: 24px;" />
      </div>
    );
    const successTemplate = (
      <div class="row align-items-center">
        <img src="/assets/img/success.svg" style="width: 24px; height: 24px;" />
      </div>
    );
    const errorTemplate = (
      <div class="row align-items-center">
        <img
          src="/assets/img/warning-danger.svg"
          style="width: 24px; height: 24px;"
        />
      </div>
    );
    if (props.loading) return loadingTemplate;
    if (props.success) return successTemplate;
    if (props.error) return errorTemplate;
    return <div />;
  }
}
