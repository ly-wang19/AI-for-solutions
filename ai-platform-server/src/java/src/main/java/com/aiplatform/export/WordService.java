package com.aiplatform.export;

import com.deepoove.poi.XWPFTemplate;
import com.deepoove.poi.config.Configure;
import com.deepoove.poi.data.ParagraphRenderData;
import com.deepoove.poi.data.TextRenderData;
import com.deepoove.poi.data.style.Style;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.*;

public class WordService {
    public static void generateDocument(String templatePath, String jsonPath, String outputPath) throws Exception {
        // 检查文件是否存在
        checkFileExists(templatePath, "模板文件");
        checkFileExists(jsonPath, "JSON数据文件");
        
        // 检查输出目录是否存在
        File outputFile = new File(outputPath);
        File outputDir = outputFile.getParentFile();
        if (outputDir != null && !outputDir.exists()) {
            if (!outputDir.mkdirs()) {
                throw new IOException("无法创建输出目录：" + outputDir.getAbsolutePath());
            }
        }

        // 读取JSON数据
        Map<String, Object> data;
        try {
            ObjectMapper mapper = new ObjectMapper();
            data = mapper.readValue(new File(jsonPath), new TypeReference<Map<String, Object>>() {});
            
            // 处理company数据
            Map<String, Object> company = (Map<String, Object>) data.get("company");
            if (company != null) {
                // 将数组转换为字符串
                if (company.get("businessPainPoints") instanceof List) {
                    List<String> points = (List<String>) company.get("businessPainPoints");
                    company.put("businessPainPoints", String.join("\n- ", points));
                }
                if (company.get("aiDigitalNeeds") instanceof List) {
                    List<String> needs = (List<String>) company.get("aiDigitalNeeds");
                    company.put("aiDigitalNeeds", String.join("\n- ", needs));
                }
            }
            
            // 处理recommendations数据
            List<Map<String, Object>> recommendations = (List<Map<String, Object>>) data.get("recommendations");
            if (recommendations != null) {
                for (Map<String, Object> rec : recommendations) {
                    // 将数组转换为字符串
                    if (rec.get("benefits") instanceof List) {
                        List<String> benefits = (List<String>) rec.get("benefits");
                        rec.put("benefits", String.join("\n- ", benefits));
                    }
                    // 将predictedImpact对象转换为字符串
                    if (rec.get("predictedImpact") instanceof Map) {
                        Map<String, Object> impact = (Map<String, Object>) rec.get("predictedImpact");
                        rec.put("predictedImpact", String.format(
                            "效率提升：%d%%\n成本降低：%d%%\n投资回报周期：%d个月",
                            impact.get("efficiency"),
                            impact.get("costReduction"),
                            impact.get("roiMonths")
                        ));
                    }
                }
            }
            
            // 添加当前日期
            data.put("currentDate", new java.text.SimpleDateFormat("yyyy年MM月dd日").format(new Date()));
            
            System.out.println("成功读取并处理JSON数据");
        } catch (IOException e) {
            throw new Exception("读取JSON数据失败: " + e.getMessage(), e);
        }
        
        // 配置模板引擎
        Configure config = Configure.builder()
            .build();
        
        // 渲染文档
        System.out.println("开始渲染文档...");
        XWPFTemplate template = null;
        try {
            // 打印数据模型，用于调试
            System.out.println("数据模型：");
            System.out.println(new ObjectMapper().writerWithDefaultPrettyPrinter().writeValueAsString(data));
            
            template = XWPFTemplate.compile(templatePath, config).render(data);
            template.writeToFile(outputPath);
            System.out.println("文档渲染完成");
        } catch (Exception e) {
            throw new Exception("渲染文档失败: " + e.getMessage(), e);
        } finally {
            if (template != null) {
                try {
                    template.close();
                } catch (IOException e) {
                    System.err.println("关闭模板时发生错误: " + e.getMessage());
                }
            }
        }
    }

    private static Map<String, Object> createStep(String stage, String duration, List<String> tasks) {
        Map<String, Object> step = new HashMap<>();
        step.put("阶段", stage);
        step.put("时长", duration);
        step.put("关键任务", tasks);
        return step;
    }

    private static Map<String, Object> createKPI(String type, String improvement, String measurement) {
        Map<String, Object> kpi = new HashMap<>();
        kpi.put("指标类型", type);
        kpi.put("预期提升", improvement);
        kpi.put("衡量方式", measurement);
        return kpi;
    }

    private static Map<String, Object> createInvestment() {
        Map<String, Object> investment = new HashMap<>();
        investment.put("软件投入", "xxx-xxx万元");
        investment.put("硬件投入", "xxx-xxx万元");
        investment.put("实施成本", "xxx-xxx万元");
        investment.put("培训成本", "xx-xx万元");
        return investment;
    }

    private static Map<String, Object> createPaybackPeriod() {
        Map<String, Object> payback = new HashMap<>();
        payback.put("预计周期", "12-18个月");
        payback.put("达到盈亏平衡点", "预计第x个月");
        payback.put("投资回报率", "预计达到xxx%");
        return payback;
    }

    private static Map<String, Object> createLongTermBenefits() {
        Map<String, Object> benefits = new HashMap<>();
        benefits.put("收入增长", "预计3年内可实现收入增长15%-20%");
        benefits.put("成本节约", "预计年均节省运营成本xxx万元");
        benefits.put("效率提升", "预计人均效能提升30%-40%");
        benefits.put("竞争优势", "显著提升市场竞争力和品牌影响力");
        return benefits;
    }

    private static Map<String, Object> createRiskControl() {
        Map<String, Object> riskControl = new HashMap<>();
        riskControl.put("技术风险", Arrays.asList(
            "系统兼容性问题",
            "数据安全风险",
            "性能瓶颈风险"
        ));
        riskControl.put("实施风险", Arrays.asList(
            "项目进度延期",
            "预算超支",
            "人员变动"
        ));
        riskControl.put("应对措施", Arrays.asList(
            "制定详细的风险应对预案",
            "建立完善的项目管理机制",
            "保持与相关方的密切沟通"
        ));
        return riskControl;
    }

    private static void checkFileExists(String path, String fileType) throws IOException {
        if (!Files.exists(Paths.get(path))) {
            throw new IOException(fileType + "不存在：" + path);
        }
    }

    public static void main(String[] args) {
        if (args.length != 3) {
            System.err.println("用法: java WordService <templatePath> <jsonPath> <outputPath>");
            System.exit(1);
        }

        try {
            System.out.println("开始生成文档...");
            System.out.println("模板路径: " + args[0]);
            System.out.println("JSON数据路径: " + args[1]);
            System.out.println("输出路径: " + args[2]);
            
            generateDocument(args[0], args[1], args[2]);
            System.out.println("文档生成成功：" + args[2]);
        } catch (Exception e) {
            System.err.println("文档生成失败：" + e.getMessage());
            e.printStackTrace();
            System.exit(1);
        }
    }
} 