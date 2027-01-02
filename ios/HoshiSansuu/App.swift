import SwiftUI
import WebKit

/// 公開サイトを全画面で開くだけのアプリ。中身の更新はサイト側で行い、アプリの入れ直しは要らない。
@main
struct HoshiSansuuApp: App {
    static let site = URL(string: "https://toshihidematsuda.github.io/kids_sansuu/")!
    static let night = Color(red: 0x16 / 255, green: 0x24 / 255, blue: 0x5c / 255)

    @State private var failed = false
    @State private var attempt = 0
    @Environment(\.scenePhase) private var scenePhase

    var body: some Scene {
        WindowGroup {
            ZStack {
                Self.night.ignoresSafeArea()
                WebView(url: Self.site, attempt: attempt, failed: $failed)
                    .ignoresSafeArea()
                    .opacity(failed ? 0 : 1)
                if failed {
                    VStack(spacing: 24) {
                        Text("つながらないみたい").font(.largeTitle.bold())
                        Text("おうちの ひとに、インターネットを みて もらってね。").font(.title3)
                        Button("もういちど") { failed = false; attempt += 1 }
                            .font(.title.bold()).padding(.horizontal, 48).padding(.vertical, 18)
                            .background(Color(red: 1, green: 0.79, blue: 0.24), in: Capsule())
                            .foregroundStyle(Self.night)
                    }
                    .foregroundStyle(.white).multilineTextAlignment(.center).padding()
                }
            }
            .statusBarHidden()
            .persistentSystemOverlays(.hidden)
            .defersSystemGestures(on: .all) // ペンでかいている途中に、画面の端の操作が出にくいようにする
            .onAppear { UIApplication.shared.isIdleTimerDisabled = true } // アプリを開いているあいだは、自動ロックで画面を消さない
            .onChange(of: scenePhase) { phase in // 戻ってきたときにも、もう一度オフにする（iOS 16 で使える書き方）
                if phase == .active { UIApplication.shared.isIdleTimerDisabled = true }
            }
        }
    }
}

struct WebView: UIViewRepresentable {
    let url: URL
    let attempt: Int
    @Binding var failed: Bool

    func makeCoordinator() -> Coordinator { Coordinator(self) }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.limitsNavigationsToAppBoundDomains = true // サイトの sw.js（オフライン用の保存）を使うために必要
        let view = WKWebView(frame: .zero, configuration: config)
        view.navigationDelegate = context.coordinator
        view.isOpaque = false
        view.backgroundColor = .clear
        view.scrollView.backgroundColor = .clear
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.scrollView.bounces = false
        view.allowsLinkPreview = false
        view.load(URLRequest(url: url))
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {
        context.coordinator.parent = self
        if context.coordinator.attempt != attempt {
            context.coordinator.attempt = attempt
            view.load(URLRequest(url: url))
        }
    }

    final class Coordinator: NSObject, WKNavigationDelegate {
        var parent: WebView
        var attempt = 0
        init(_ parent: WebView) { self.parent = parent }

        // このアプリのページ以外は開かない
        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction) async -> WKNavigationActionPolicy {
            guard let to = action.request.url else { return .cancel }
            return to.scheme == "https" && to.host == parent.url.host && to.path.hasPrefix("/kids_sansuu") ? .allow : .cancel
        }
        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            if (error as NSError).code != NSURLErrorCancelled { parent.failed = true }
        }
        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }
    }
}
