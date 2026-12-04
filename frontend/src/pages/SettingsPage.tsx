import BaseInfoForm from "../components/BaseInfoForm";
import { useBaseInfo } from "../hooks/useBaseInfo";

export default function SeettingsPages() {
    const {
        baseInfo,
        loaded,
        loading,
        error,
        saving,
        save,
        refresh,
    } = useBaseInfo();

    return (
        <section className="app-main" aria-labelledby="react-settings-heading">
            <div className="page-heading">
                <div>
                    <p className="eyebrow">SETTINGS</p>
                    <h2 id="react-settings-heading">設定</h2>
                </div>
            </div>

            {loading && <p role="status">基準情報を読み込み中です</p>}

            {error && (
                <div role="alert">
                    <p>{error}</p>
                    <button
                        type="button"
                        className="secondary-button"
                        onClick={refresh}
                        disabled={loading || saving}
                    >
                        再取得
                    </button>
                </div>
            )}

            {loaded && (
                <div className="settings-layout">
                    <BaseInfoForm
                        initialValues={baseInfo}
                        saving={saving || loading}
                        onSave={save}
                    />

                    <section className="card balance-card" aria-labelledby="react-saved-info-heading">
                        <p className="eyebrow">計算の基準</p>
                        <h3 id="react-saved-info-heading">保存した内容</h3>

                        <p className="balance-caption">基準残高（円）</p>
                        <p className="balance-value">
                            {baseInfo === null
                                ? "未設定"
                                : baseInfo.balance}
                        </p>

                        <p className="base-date">
                            基準日：
                            {baseInfo === null
                                ? "未設定"
                                : baseInfo.baseDate}
                        </p>
                    </section>
                </div>
            )}
        </section>
    );
}